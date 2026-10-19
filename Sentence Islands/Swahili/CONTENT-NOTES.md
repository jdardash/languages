# Swahili content notes

## How it was made

`vocab.csv` is ranked from my own count of the Common Voice Swahili sentence text (`server/data/sw` in github.com/common-voice/common-voice, CC0), about 922,000 words. Dialect files were skipped; livestock and agriculture sets count half. A script merged verb forms under the ku- infinitive (sitaki counts for kutaka), nouns with plurals and -ni locatives, adjectives across noun classes. The text is mostly news and Wikipedia, so spoken basics (greetings, courtesy, food, transport) score eight times their count, floor 25. Politics, war and names were dropped. All sentences, glosses and examples were written for this app, not copied.

Register: Standard Swahili of Tanzania and the Kenyan coast, from a polite adult visitor. There is one "you" for one person, so politeness lives in greetings and titles (shikamoo, mama, mzee, naomba). Wewe appears mostly in small-talk (111 to 120); ninyi and mna- only for groups. Swahili does not mark the speaker's gender.

## Spelling and sound

Latin script, so `roman` stays empty. Every letter is spoken; stress falls on the second-to-last syllable.

| Letter | Sound | Example |
| --- | --- | --- |
| a e i o u | short and pure, as in Spanish | habari |
| ng' | as in "singer" | ng'ombe |
| ng | as in "finger" | ngapi |
| ny | as in "canyon" | nyumbani |
| dh | "th" in "this" | tafadhali |
| th | "th" in "think" | thelathini |
| gh | a soft gargled g | ghali |
| m, n before a consonant | its own syllable | mtu, nchi |

## Check with a native speaker

1. Sentence 2: "Habari zako?" or "Na wewe je?"
2. Sentence 4: how an adult answers a child's shikamoo?
3. Sentence 13: "Neno X linamaanisha nini?" or "X ni nini?"
4. Sentence 17: nirekebishe or nisahihishe?
5. Sentence 44: geuka, kata or pinda?
6. Sentence 53: polite enough for bargaining?
7. Sentence 56: M-Pesa in Tanzania too?
8. Sentence 63: linafunguliwa or linafungua?
9. Sentences 111 to 120: mambo and poa too street?
10. Rank 5: keep kuwa as "that" (Kenyan) in the gloss?
11. Rank 92: jambo glossed "hello"; locals say hujambo.
12. Rank 100: ndiyo or ndio?
13. Rank 132: is the mzungu example fine in tone?
14. Rank 151: iko as headword for niko, uko, yuko?
15. Rank 161: hoteli for a small eatery, both countries?
16. Ranks 315 and 348: tiketi or tikiti; kwanini or kwa nini?
17. Rank 408: marahaba is rare in the corpus; its rank is judgment.
18. Ranks 474 and 495: kuoa (a man), kuolewa (a woman).
