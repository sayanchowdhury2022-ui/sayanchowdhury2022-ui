<p align="center">
  <img src="./primex-studio.png" alt="PRIMEX Studio" width="840">
</p>

# Sayan Chowdhury

I build web apps through **PRIMEX Studio**. I’m especially interested in what happens after the interface looks right: whether a progress metric counts the right things, whether a swipe interrupts scrolling, and what a screen gives away when someone else can see it.

## Selected engineering work

| Project | Design choice | Explore |
| :--- | :--- | :--- |
| **Axiom** | Counts only leaf topics toward syllabus completion. | [App](https://axiom-primex-study.chowdhurysayan2026.chatgpt.site/) · [Tests](https://github.com/sayanchowdhury2022-ui/Axiom/blob/main/model.test.mjs) |
| **PrimeChat** | Separates swipe-to-reply from scroll and limits the visible message window. | [App](https://primechat.chowdhurysayan2026.chatgpt.site/) · [Code](https://github.com/sayanchowdhury2022-ui/PrimeChat/blob/main/history-window.ts) |
| **Benford Lab** | Compares first digits with Benford’s Law and reports skipped inputs. | [Lab](https://primex-benford-lab.chowdhurysayan2026.chatgpt.site/) · [Source](https://github.com/sayanchowdhury2022-ui/sayanchowdhury2022-ui/tree/main/benford-lab) |
| **WinSa** | Limits what archive entries reveal in previews. | [App](https://winsa.chowdhurysayan2026.chatgpt.site/) · [Design notes](https://github.com/sayanchowdhury2022-ui/WinSa#design-decisions) |
| **A Curious Universe** | Offers an editorial sequence and a chapter index for quick navigation. | [Site](https://sayan-personal-universeerse.chowdhurysayan2026.chatgpt.site/) · [Case study](https://github.com/sayanchowdhury2022-ui/Curious-Universe) |

## Code walkthroughs

Expand a walkthrough to see the code and the decision behind it. These are excerpts from published modules, not complete deployments.

<details>
<summary><strong>Axiom · Syllabus-tree completion</strong></summary>

Parent topics group the work; only leaves count toward the percentage. A branch uses the same rule after restricting the calculation to its descendants. That keeps parent and child completion from being counted twice.

```javascript
export function descendants(items, id) {
  const found = new Set([id]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const t of items) {
      if (t.parentId && found.has(t.parentId) && !found.has(t.id)) {
        found.add(t.id);
        changed = true;
      }
    }
  }
  return found;
}

export function leafItems(items) {
  const parents = new Set(items.map(t => t.parentId).filter(Boolean));
  return items.filter(t => !parents.has(t.id));
}

export function progress(items) {
  const leaves = leafItems(items);
  return leaves.length
    ? Math.round(leaves.filter(t => ['Completed', 'Mastered'].includes(t.status)).length / leaves.length * 100)
    : 0;
}

export function branchProgress(items, id) {
  const ids = descendants(items, id);
  return progress(items.filter(t => ids.has(t.id)));
}
```

[Workspace model](https://github.com/sayanchowdhury2022-ui/Axiom/blob/main/model.js) · [Model tests](https://github.com/sayanchowdhury2022-ui/Axiom/blob/main/model.test.mjs) · [Public repository](https://github.com/sayanchowdhury2022-ui/Axiom)

</details>

<details>
<summary><strong>PrimeChat · Reply gestures and reactions</strong></summary>

The gesture stays pending until the drag has a clear direction. A vertical drag stays a scroll; a rightward drag only commits a reply after crossing a separate distance threshold. Reaction updates replace the current user’s previous reaction rather than counting it twice.

```typescript
export const REPLY_DISTANCE=52;
export type Gesture={x:number;y:number;pointer:number;axis:'pending'|'reply'|'scroll';distance:number};
export function startGesture(x:number,y:number,pointer:number):Gesture{return {x,y,pointer,axis:'pending',distance:0}}
export function moveGesture(g:Gesture,x:number,y:number):Gesture{
 const dx=x-g.x,dy=y-g.y;
 let axis=g.axis;
 if(axis==='pending'){
  if(Math.abs(dy)>8&&Math.abs(dy)>=Math.abs(dx))axis='scroll';
  else if(dx>8&&dx>Math.abs(dy)*1.25)axis='reply';
  else if(dx< -10)axis='scroll';
 }
 return {...g,axis,distance:axis==='reply'?Math.min(84,Math.max(0,dx)):0};
}
export const shouldReply=(g:Gesture|null)=>!!g&&g.axis==='reply'&&g.distance>=REPLY_DISTANCE;
export type Reaction={emoji:string;count:number;mine:boolean};
export function withReaction(rows:Reaction[]=[],emoji:string):Reaction[]{
 const next=rows.map(r=>({...r,count:r.count-(r.mine?1:0),mine:false})).filter(r=>r.count>0);
 if(emoji){const existing=next.find(r=>r.emoji===emoji);if(existing){existing.count++;existing.mine=true}else next.push({emoji,count:1,mine:true})}
 return next;
}
```

[Gesture module](https://github.com/sayanchowdhury2022-ui/PrimeChat/blob/main/message-gesture.ts) · [Public repository](https://github.com/sayanchowdhury2022-ui/PrimeChat)

</details>

<details>
<summary><strong>PrimeChat · Variable-height message window</strong></summary>

Build cumulative offsets from measured or estimated row heights. A binary search locates each visible edge; the render range adds extra rows on both sides so a short scroll doesn’t immediately run out of rendered content.

```typescript
export function historyOffsets(ids: string[], heights: Map<string, number>, estimate = 84) {
  const offsets = [0];
  for (const id of ids) offsets.push(offsets.at(-1)! + (heights.get(id) || estimate));
  return offsets;
}

export function historyIndex(offsets: number[], position: number) {
  let lo = 0, hi = offsets.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (offsets[mid] <= position) lo = mid;
    else hi = mid - 1;
  }
  return Math.min(lo, Math.max(0, offsets.length - 2));
}

export function historyRange(offsets: number[], top: number, height: number, overscan = 12) {
  const count = offsets.length - 1;
  return {
    start: Math.max(0, historyIndex(offsets, Math.max(0, top)) - overscan),
    end: Math.min(count, historyIndex(offsets, Math.max(0, top) + height) + overscan + 1),
  };
}
```

[History-window module](https://github.com/sayanchowdhury2022-ui/PrimeChat/blob/main/history-window.ts) · [Runnable examples](https://github.com/sayanchowdhury2022-ui/PrimeChat/blob/main/history-window.mjs)

</details>

<details>
<summary><strong>Benford Lab · First-digit parsing and fit</strong></summary>

Read the leading nonzero digit directly from the input text, including scientific notation. Track zero and invalid entries separately. Compare observed shares with Benford’s expected shares using mean absolute deviation. That describes the fit; it does not diagnose fraud.

```javascript
export const INPUT_LIMIT=300000;
export const probability=d=>Math.log1p(1/d)/Math.LN10;
const number=/^[+-]?((?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+))(?:e[+-]?[0-9]+)?$/i;
export function parse(text){
 if(text.length>INPUT_LIMIT)throw new RangeError('Input is too long. Limit: 300,000 characters.');
 const out={digits:[],zeros:0,invalid:0};
 for(const token of text.trim().split(/[\s,;]+/)){
  if(!token)continue;
  const match=number.exec(token);
  if(!match){out.invalid++;continue}
  const digit=match[1].match(/[1-9]/)?.[0];
  if(digit)out.digits.push(Number(digit));else out.zeros++;
 }
 return out;
}
export function analyze(text){
 const {digits,zeros,invalid}=parse(text),n=digits.length,counts=Array(9).fill(0);
 for(const digit of digits)counts[digit-1]++;
 const rows=counts.map((count,i)=>({digit:i+1,count,observed:n?count/n:null,expected:probability(i+1)}));
 return {rows,n,zeros,invalid,mad:n?rows.reduce((sum,r)=>sum+Math.abs(r.observed-r.expected),0)/9:null};
}
```

[Analysis model](./benford-lab/model.mjs) · [Case study and source bundle](https://github.com/sayanchowdhury2022-ui/sayanchowdhury2022-ui/tree/main/benford-lab)

</details>

## Applied statistics

### Benford Lab

Benford Lab is an interactive companion to our team’s presentation, which placed **second at a National Statistics Day 2026 competition**. Both start with the same question: why does 1 appear as the first digit so much more often than 9 in some datasets?

The talk derives the first-digit distribution from the fractional part of a logarithm, then compares the prediction with the first digits of powers of two. It also considers where the model breaks down, such as assigned numbers and datasets confined to a narrow range. A mismatch can suggest a closer look; it isn’t proof of fraud.

[Live lab](https://primex-benford-lab.chowdhurysayan2026.chatgpt.site) · [Case study and source](https://github.com/sayanchowdhury2022-ui/sayanchowdhury2022-ui/tree/main/benford-lab) · [Original presentation (.pptx, 19 MiB)](./Benford%27s%20Law%20PPT%20NSD2026.pptx)

![Benford’s theoretical first-digit distribution falls from 30.1% for 1 to 4.6% for 9.](./benford-first-digits.png)
