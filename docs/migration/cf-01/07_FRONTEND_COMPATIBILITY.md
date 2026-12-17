# Frontend compatibility

| Check | Result |
| --- | --- |
| Original inventory | 297 files and 169,232,094 bytes |
| Modified, missing or added protected files | 0 |
| SHA-256 | 297 of 297 |
| Existing local URLs | 295 byte-identical HTTP bodies and two legacy 301 redirects |
| Browser smoke | Eight scenarios in desktop Chromium and emulated Pixel 7 |
| Media and motion | Cinematic hero video decoded and sought, both character videos decoded after scrolling, GSAP and ScrollTrigger loaded, and mobile doors opened |
| Language and navigation | Japanese toggle and the existing mobile bottom navigation tested |

Sixteen paired public viewport captures were compared. Thirteen were luminance-identical. Desktop Home and Contact differed on 0.224% and 0.346% of pixels respectively at a 20/255 luminance threshold. Mobile Home differed only below that threshold. External traffic was blocked, motion preference was reduced for snapshots, and video was paused before capture. Separate animation smoke used the normal browser configuration. The viewport captures do not prove frame-by-frame or full-scroll equivalence.

Solutions renders its existing Services and Work sections including internal products. The approved page uses js/tt-service-catalogue.js and js/tt-solutions.js. The separate solutions-content.js API consumer is not loaded. The Worker preserves the underlying JSON and page bytes. Separately approved changes are needed to make Admin records update the approved Solutions cards.

Raw MISSION 08-QA material was unavailable. BE-01 summarised the historical findings. Real Safari and device testing remains open.
