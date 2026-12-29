// IMCG HSSC-I Class 11 — FULL English Compulsory Expansion (NBF + FBISE Board Grammar & Writing)
// Load right between data.js and app.js in index.html!
(function () {
  if (!window.HSSC_DATA || !Array.isArray(window.HSSC_DATA.subjects)) return;
  const eng = window.HSSC_DATA.subjects.find(s => s.id === 'english');
  if (!eng) return;

  eng.desc = 'Full NBF Edition: Prose, Poetry, Grammar, Narration, Voices & Writing Skills (30 MCQs)';

  eng.notes = [
    {
      title: 'Unit 1: Family Values in Pakistan (Prose)',
      points: [
        'Highlights core Pakistani family ethics: respect for elders, affection for youngsters, hospitality & collective support.',
        'Joint family system promotes sharing, empathy, moral discipline & emotional security during hard times.',
        'Exam Focus: Compare traditional values with modern lifestyle; stress patience, tolerance & responsibility.'
      ]
    },
    {
      title: 'Poem: The Wind (R.L. Stevenson)',
      points: [
        'Speaker observes the wind acting powerfully (tossing kites, blowing birds) yet remaining completely invisible.',
        'Key Device: Personification ("O wind, a-blowing all day long") & rhetorical questions creating wonder.',
        'Theme: Unseen forces in nature can be gentle, playful, mysterious and immensely powerful.'
      ]
    },
    {
      title: 'Prose / Story: Butterflies (Roger Dean Kiser)',
      points: [
        'Explores how a small act of genuine kindness, understanding and compassion leaves a lifelong positive impact.',
        'Symbolism: Butterflies represent beauty, transformation, hope and fragile human feelings.',
        'Character Focus: Empathy over judgment — helping others heal builds stronger communities.'
      ]
    },
    {
      title: 'Informative Text: Clean Water & Sanitation (SDG 6)',
      points: [
        'UN Sustainable Development Goal 6 (SDG 6) aims to ensure safe drinking water and sanitation for everyone.',
        'Preventable waterborne diseases drop sharply with handwashing, clean filtration & safe wastewater disposal.',
        'Action Points: Stop water wastage, protect rivers from industrial waste & promote community hygiene.'
      ]
    },
    {
      title: 'Poetry: Shooting Stars & Poetic Devices Mastery',
      points: [
        'Simile: Comparison using "like" or "as" (e.g., as light as a feather).',
        'Metaphor: Direct comparison WITHOUT like/as (e.g., All the world is a stage).',
        'Personification: Human traits given to non-living things (e.g., The stars danced in the sky).',
        'Alliteration: Repeated initial consonant sound (e.g., bright burning beams).',
        'Hyperbole: Intentional exaggeration for emphasis. | Onomatopoeia: Sound words (buzz, hiss, crash).',
        'Imagery: Sensory details (visual, auditory, tactile, olfactory, gustatory). | Irony: Contrast between expectation & reality.'
      ]
    },
    {
      title: 'Board Grammar 1: Tenses, Subject-Verb & Conditionals',
      points: [
        'Singular subjects (Each, Every, Neither, Either, Everyone, News, Mathematics) take SINGULAR verbs (is/has/was).',
        'Subjects joined by "neither...nor / either...or": verb agrees with the NEARER subject.',
        'Conditional Zero: If + Present, Present (facts). | Type 1: If + Present, will + V1 (likely).',
        'Conditional Type 2: If + Past Simple (were), would + V1 (unreal). | Type 3: If + had + V3, would have + V3 (past regret).'
      ]
    },
    {
      title: 'Board Grammar 2: Active ↔ Passive Voice',
      points: [
        'Present Simple: am/is/are + V3 | Past Simple: was/were + V3 | Future Simple: will be + V3.',
        'Continuous: am/is/are/was/were + being + V3 | Perfect: has/have/had + been + V3.',
        'Modals (can, must, should): modal + be + V3 | Imperative: Let + Object + be + V3.'
      ]
    },
    {
      title: 'Board Grammar 3: Direct ↔ Indirect Narration',
      points: [
        'Past reporting verb ("said") backshifts tenses: Present Simple → Past Simple; Present Cont. → Past Cont.; Present Perfect → Past Perfect; will → would; can → could.',
        'Time/Place shifts: today → that day; yesterday → the previous day; tomorrow → the next day; here → there; now → then; this → that.',
        'Questions use asked + if/whether (yes/no) or wh-word — NO question word inversion (remove "do/does/did")!'
      ]
    },
    {
      title: 'Board Grammar 4: Articles, Prepositions & Modals',
      points: [
        'Articles: "a" before consonant SOUND (a university); "an" before vowel SOUND (an honest girl, an hour); "the" for specific/unique nouns.',
        'Prepositions of time: "at" (clock time: at 6 PM), "on" (days/dates: on Monday), "in" (months/years/seasons: in 2026).',
        'Phrasal Verbs: give up (quit), look after (care for), call off (cancel), put off (postpone), run out of (finish supply).'
      ]
    },
    {
      title: 'Section B & C: Comprehension, Paraphrasing, Précis & Writing',
      points: [
        'Précis Rules: 1/3 length of original, 3rd person, past tense, own words, NO examples/quotes, add a crisp title.',
        'Paraphrasing Poetry: Convert poetic lines into clear simple prose keeping the exact meaning & tone.',
        'Formal Letter / Application: Address/Date → Subject → Salutation → Intro → Details → Action Request → Yours sincerely/faithfully.',
        'Report Writing: Title → Byline/Date → Introduction → Findings/Observations → Conclusion & Recommendations.'
      ]
    }
  ];

  eng.repeated = [
    { q: 'Identify Simile, Metaphor, Personification, Alliteration & Imagery from unseen poetry stanzas.', freq: '🔥 5-Year Repeated (Sec B)', pts: 'Quote the exact phrase → name the figure of speech → explain the meaning/effect in 2 sentences.' },
    { q: 'Write a Précis (1/3 length) of an unseen passage with a suitable title.', freq: '🔥 5-Year Repeated (Sec B)', pts: 'Count words carefully, stay near 1/3, omit examples/statistics, use your own words & give a short title.' },
    { q: 'Change Narration (Direct ↔ Indirect) — statements, questions & imperatives.', freq: '🔥 Very High (Board Grammar)', pts: 'Watch pronoun shifts (SON rule: 1st=Sub, 2nd=Obj, 3rd=No change) + tense backshift + time words!' },
    { q: 'Transform Active ↔ Passive Voice (including modals & imperative sentences).', freq: '🔥 Very High (Board Grammar)', pts: 'Always check tense first, keep V3 (past participle), use "being" for continuous & "been" for perfect.' },
    { q: 'Paraphrase a stanza from "The Wind" or unseen poem in simple prose.', freq: '⭐ Repeated Short Q', pts: 'Avoid copying poetic inversions; write clear complete sentences in natural modern English.' },
    { q: 'Discuss the moral theme of "Family Values in Pakistan" or "Butterflies".', freq: '⭐ Repeated Long Q', pts: 'Open with topic sentence → give 2–3 textual points → end with modern real-life relevance.' },
    { q: 'Write a formal Report on a college event or a civic issue (e.g., Clean Water / Library / Sports Day).', freq: '🔥 5-Year Repeated (Sec C)', pts: 'Include Title, Date/Reporter, Purpose, Main Observations & Practical Suggestions.' },
    { q: 'Write a Formal Letter to the Editor / Application to the Principal with proper layout.', freq: '🔥 5-Year Repeated (Sec C)', pts: 'Keep tone polite & formal; avoid slang/contractions; clearly state problem + requested action.' },
    { q: 'Correct Subject-Verb Agreement, Prepositions & Conditional sentences.', freq: '⭐ Repeated MCQs (Sec A)', pts: 'Check singular/plural cues ("each, neither, jury") and match conditional clauses accurately.' },
    { q: 'Use high-frequency Phrasal Verbs & Idioms in meaningful sentences.', freq: '⭐ Repeated Grammar Q', pts: 'Know: call off, put off, give up, look after, break down, once in a blue moon, a blessing in disguise.' }
  ];

  eng.quiz = [
    { rep: true, q: '"The angry storm roared through the night." Which poetic device is used?', opts: ['Simile', 'Personification', 'Alliteration', 'Oxymoron'], a: 1, exp: 'Giving human emotion/action ("angry", "roared") to a storm is Personification.' },
    { rep: true, q: '"Time is a thief." This sentence is an example of:', opts: ['Simile', 'Metaphor', 'Hyperbole', 'Onomatopoeia'], a: 1, exp: 'Direct comparison without "like" or "as" is a Metaphor.' },
    { rep: true, q: '"Her smile shone like the morning sun." Identify the device:', opts: ['Simile', 'Metaphor', 'Irony', 'Alliteration'], a: 0, exp: 'Comparison using "like" or "as" is a Simile.' },
    { rep: true, q: '"Sweet silent shadows shifted softly." Which device dominates?', opts: ['Alliteration', 'Oxymoron', 'Hyperbole', 'Pun'], a: 0, exp: 'Repetition of initial "s" consonant sound is Alliteration.' },
    { rep: false, q: '"I have a million things to do today!" is an example of:', opts: ['Litotes', 'Hyperbole', 'Metaphor', 'Personification'], a: 1, exp: 'Deliberate exaggeration for emphasis is Hyperbole.' },
    { rep: false, q: '"The bees buzzed loudly in the garden." The word "buzzed" shows:', opts: ['Onomatopoeia', 'Simile', 'Irony', 'Alliteration'], a: 0, exp: 'Words that imitate natural sounds (buzz, hiss, crash) are Onomatopoeia.' },
    { rep: true, q: 'Neither of the girls ___ submitted the form yet.', opts: ['have', 'has', 'are', 'were'], a: 1, exp: '"Neither of..." takes a singular verb ("has").' },
    { rep: true, q: 'Each student and teacher ___ required to attend the seminar.', opts: ['are', 'were', 'is', 'have'], a: 2, exp: '"Each / Every" makes the subject singular → "is".' },
    { rep: true, q: 'Either Ali or his friends ___ going to win the prize.', opts: ['is', 'was', 'are', 'has'], a: 2, exp: 'With "either...or", the verb agrees with the nearer subject ("friends" → plural "are").' },
    { rep: true, q: 'If she studies regularly, she ___ secure a distinction.', opts: ['would', 'will', 'had', 'was'], a: 1, exp: 'Conditional Type 1: If + Present Simple → will + V1.' },
    { rep: true, q: 'If I ___ you, I would revise past papers daily.', opts: ['am', 'was', 'were', 'had'], a: 2, exp: 'Conditional Type 2 uses "were" for imaginary situations: "If I were you..."' },
    { rep: true, q: 'If they had left early, they ___ caught the train.', opts: ['will have', 'would have', 'would', 'had'], a: 1, exp: 'Conditional Type 3: If + had + V3 → would have + V3.' },
    { rep: true, q: 'Passive: "The teacher praised the whole class."', opts: ['The whole class praised the teacher.', 'The whole class was praised by the teacher.', 'The whole class is praised.', 'The whole class had been praised.'], a: 1, exp: 'Past Simple Passive: was/were + V3 ("was praised").' },
    { rep: true, q: 'Passive: "She is writing a formal report."', opts: ['A formal report is written by her.', 'A formal report is being written by her.', 'A formal report was being written.', 'A formal report has been written.'], a: 1, exp: 'Present Continuous Passive: is/am/are + being + V3.' },
    { rep: true, q: 'Passive: "You must follow the safety rules."', opts: ['The safety rules must followed.', 'The safety rules must be followed by you.', 'The safety rules are followed.', 'The safety rules were followed.'], a: 1, exp: 'Modal Passive: modal + be + V3 ("must be followed").' },
    { rep: true, q: 'Passive of imperative: "Open the door."', opts: ['Let the door be opened.', 'The door opened.', 'Door is open.', 'Let open door.'], a: 0, exp: 'Imperative Passive: Let + Object + be + V3.' },
    { rep: true, q: 'Indirect: He said, "I am working hard."', opts: ['He said that he is working hard.', 'He said that he was working hard.', 'He said he works hard.', 'He told he worked hard.'], a: 1, exp: 'Past reporting verb shifts Present Continuous → Past Continuous.' },
    { rep: true, q: 'Indirect: Sara asked, "Where do you live?"', opts: ['Sara asked where do I live.', 'Sara asked where I lived.', 'Sara asked that where I lived.', 'Sara asks where I live.'], a: 1, exp: 'In Indirect questions, remove "do/does/did" and use statement order + past tense.' },
    { rep: true, q: 'Indirect: Ali said, "I will finish it tomorrow."', opts: ['Ali said he will finish it tomorrow.', 'Ali said that he would finish it the next day.', 'Ali said he would finish it yesterday.', 'Ali told he finished it.'], a: 1, exp: '"will" → "would" and "tomorrow" → "the next day".' },
    { rep: true, q: 'Indirect: The teacher said, "Honesty is the best policy."', opts: ['The teacher said that honesty was the best policy.', 'The teacher said that honesty is the best policy.', 'The teacher asked honesty is best.', 'The teacher told honesty will be best.'], a: 1, exp: 'Universal truths do NOT change tense in Indirect Speech!' },
    { rep: true, q: 'He is ___ honest officer and works in ___ university.', opts: ['a / an', 'an / a', 'an / an', 'a / a'], a: 1, exp: 'Sound rule: "honest" starts with vowel sound (an); "university" starts with /y/ sound (a).' },
    { rep: true, q: 'She has been preparing for her exams ___ October.', opts: ['for', 'since', 'from', 'at'], a: 1, exp: 'Exact starting point (October, Monday, 2024) takes "since".' },
    { rep: false, q: 'The meeting will start sharply ___ 9:30 AM ___ Monday.', opts: ['on / at', 'at / on', 'in / on', 'at / in'], a: 1, exp: '"at" for clock time; "on" for days and dates.' },
    { rep: true, q: 'What does the phrasal verb "call off" mean?', opts: ['Continue', 'Cancel', 'Delay happily', 'Celebrate'], a: 1, exp: '"Call off" = cancel (e.g., The match was called off due to rain).' },
    { rep: false, q: 'Choose the meaning of "put off":', opts: ['Postpone', 'Complete', 'Accept', 'Destroy'], a: 0, exp: '"Put off" = postpone / delay to a later time.' },
    { rep: false, q: 'Idiom: "A blessing in disguise" means:', opts: ['A hidden curse', 'Something good that seemed bad at first', 'A secret gift', 'A sudden storm'], a: 1, exp: 'A misfortune that turns out to bring a good result.' },
    { rep: true, q: 'The ideal length of a Précis is approximately:', opts: ['Equal to original', 'One-half (1/2)', 'One-third (1/3)', 'Two-thirds (2/3)'], a: 2, exp: 'A standard FBISE Précis is about 1/3 of the original passage + a crisp title.' },
    { rep: false, q: 'Which UN SDG focuses on Clean Water and Sanitation?', opts: ['SDG 2', 'SDG 4', 'SDG 6', 'SDG 13'], a: 2, exp: 'SDG 6 targets universal clean water and sanitation.' },
    { rep: false, q: 'Who wrote the poem "The Wind"?', opts: ['William Wordsworth', 'Robert Louis Stevenson', 'John Keats', 'Robert Frost'], a: 1, exp: 'Robert Louis Stevenson wrote "The Wind" (personifying wind as an unseen force).' },
    { rep: true, q: 'What is the tone of a formal Letter to the Editor?', opts: ['Casual & slangy', 'Polite, objective & respectful', 'Angry & rude', 'Poetic & rhyming'], a: 1, exp: 'Formal letters require polite, clear, objective language without contractions.' }
  ];
})();
