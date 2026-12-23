/* JS Field Guide — small, dependency-free interactions. */
(() => {
  'use strict';

  const root = document.documentElement;
  const STORAGE_KEYS = {
    lang: 'js-field-guide:lang',
    progress: 'js-field-guide:progress'
  };

  const storage = {
    get(key) {
      try {
        return window.localStorage.getItem(key);
      } catch (error) {
        return null;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, value);
      } catch (error) {
        /* Private mode or embedded preview: the page still works without storage. */
      }
    }
  };

  /* -----------------------------------------------------------------------
     Language
     ----------------------------------------------------------------------- */

  const langButtons = Array.from(document.querySelectorAll('[data-lang-btn]'));
  let currentLang = root.dataset.lang === 'en' ? 'en' : 'zh-Hant';

  function setLanguage(lang, persist = true) {
    currentLang = lang === 'en' ? 'en' : 'zh-Hant';
    root.dataset.lang = currentLang;
    root.lang = currentLang;

    langButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.langBtn === currentLang));
    });

    document.title = currentLang === 'en'
      ? 'JS Field Guide | Learn JavaScript by doing'
      : 'JavaScript 學習指南｜JS Field Guide';

    if (persist) {
      storage.set(STORAGE_KEYS.lang, currentLang);
    }

    refreshProgressAria();

    if (quizInitialized) {
      if (quizFinished) {
        renderResult();
      } else {
        renderQuestion();
      }
    }
  }

  langButtons.forEach((button) => {
    button.addEventListener('click', () => setLanguage(button.dataset.langBtn));
  });

  /* -----------------------------------------------------------------------
     Hero console — run the tiny welcome example again
     ----------------------------------------------------------------------- */

  const runButton = document.getElementById('hero-run');
  const heroOutput = document.getElementById('hero-output');
  const consoleStatus = document.querySelector('.console-status');
  let runTimer = null;

  if (runButton && heroOutput) {
    runButton.addEventListener('click', () => {
      window.clearTimeout(runTimer);
      runButton.disabled = true;
      runButton.classList.add('is-running');
      heroOutput.textContent = 'Running…';
      if (consoleStatus) consoleStatus.textContent = 'running…';

      runTimer = window.setTimeout(() => {
        heroOutput.innerHTML = 'Hello, you!<span class="cursor" aria-hidden="true"></span>';
        runButton.disabled = false;
        runButton.classList.remove('is-running');
        if (consoleStatus) consoleStatus.textContent = 'exit 0';
      }, 650);
    });
  }

  /* -----------------------------------------------------------------------
     Roadmap progress — saved locally in this browser
     ----------------------------------------------------------------------- */

  const moduleCards = Array.from(document.querySelectorAll('.module-card'));
  const doneButtons = Array.from(document.querySelectorAll('[data-done]'));
  const progressCount = document.getElementById('progress-count');
  const progressTrack = document.getElementById('progress-track');
  const progressFill = document.getElementById('progress-fill');
  const resetProgress = document.getElementById('reset-progress');
  let completed = new Set();

  try {
    const saved = JSON.parse(storage.get(STORAGE_KEYS.progress) || '[]');
    if (Array.isArray(saved)) {
      saved.forEach((value) => {
        const number = Number(value);
        if (Number.isInteger(number) && number >= 1 && number <= moduleCards.length) {
          completed.add(number);
        }
      });
    }
  } catch (error) {
    completed = new Set();
  }

  function refreshProgressAria() {
    if (!progressTrack || !progressCount) return;
    const count = completed.size;
    const total = moduleCards.length || 11;
    const percent = Math.round((count / total) * 100);

    progressTrack.setAttribute('aria-valuenow', String(percent));
    progressTrack.setAttribute('aria-valuetext', currentLang === 'en'
      ? `${count} of ${total} modules complete`
      : `已完成 ${total} 個單元中的 ${count} 個`);
    progressCount.textContent = `${count} / ${total}`;
  }

  function updateProgress() {
    moduleCards.forEach((card) => {
      const number = Number(card.dataset.module);
      const isDone = completed.has(number);
      card.classList.toggle('is-done', isDone);
      const button = card.querySelector('[data-done]');
      if (button) button.setAttribute('aria-pressed', String(isDone));
    });

    const total = moduleCards.length || 11;
    const count = completed.size;
    const percent = Math.round((count / total) * 100);

    if (progressFill) progressFill.style.width = `${percent}%`;
    if (resetProgress) resetProgress.disabled = count === 0;
    refreshProgressAria();
  }

  function saveProgress() {
    storage.set(STORAGE_KEYS.progress, JSON.stringify(Array.from(completed).sort((a, b) => a - b)));
  }

  doneButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const number = Number(button.dataset.done);
      if (completed.has(number)) {
        completed.delete(number);
      } else {
        completed.add(number);
      }
      saveProgress();
      updateProgress();
    });
  });

  if (resetProgress) {
    resetProgress.addEventListener('click', () => {
      completed.clear();
      saveProgress();
      updateProgress();
    });
  }

  /* -----------------------------------------------------------------------
     Predict-the-output quiz
     ----------------------------------------------------------------------- */

  const questions = [
    {
      prompt: {
        'zh-Hant': 'a + b 的結果是什麼？',
        en: 'What is the value of a + b?'
      },
      code: [
        '<span class="tok-key">const</span> a = <span class="tok-str">"5"</span>;',
        '<span class="tok-key">const</span> b = <span class="tok-num">2</span>;',
        '',
        '<span class="tok-fn">console</span>.log(a + b);'
      ].join('\n'),
      options: ['7', '"52"', '52', 'NaN'],
      correct: 1,
      explain: {
        'zh-Hant': '由於 a 是字串，+ 會執行字串連接而不是加法，所以得到字串 <code>"52"</code>。想得到 7，可以先把 a 轉成數字。',
        en: 'Because a is a string, + concatenates instead of adding. The result is the string <code>"52"</code>. Convert a to a number first if you want 7.'
      }
    },
    {
      prompt: {
        'zh-Hant': 'typeof null 會回傳什麼？',
        en: 'What does typeof null return?'
      },
      code: '<span class="tok-fn">console</span>.log(<span class="tok-key">typeof</span> <span class="tok-num">null</span>);',
      options: ['"object"', '"null"', '"undefined"', '"boolean"'],
      correct: 0,
      explain: {
        'zh-Hant': '這是 JavaScript 早期留下來的特殊行為：typeof null 回傳 <code>"object"</code>。它不是真正的物件，只是 typeof 的特例。',
        en: 'This is a long-standing JavaScript quirk: typeof null returns <code>"object"</code>. Null is not actually an object here — it is simply a special case in typeof.'
      }
    },
    {
      prompt: {
        'zh-Hant': '程式會依序印出什麼？',
        en: 'What is printed, in order?'
      },
      code: [
        '<span class="tok-key">for</span> (<span class="tok-key">let</span> i = <span class="tok-num">0</span>; i &lt; <span class="tok-num">5</span>; i++) {',
        '  <span class="tok-key">if</span> (i === <span class="tok-num">2</span>) <span class="tok-key">continue</span>;',
        '  <span class="tok-fn">console</span>.log(i);',
        '}'
      ].join('\n'),
      options: ['0 1 2 3 4', '0 1 3 4', '0 1 2', '0 1'],
      correct: 1,
      explain: {
        'zh-Hant': 'continue 會跳過「這一次」迴圈剩下的程式，直接進入下一次。所以只有 i 等於 2 時不列印，其餘照常輸出；若是 break 才會整個迴圈停下來。',
        en: 'continue skips only the rest of the current iteration. When i is 2 the log is skipped, and the loop carries on; break would stop the entire loop instead.'
      }
    },
    {
      prompt: {
        'zh-Hant': '最後印出的答案是什麼？',
        en: 'What is printed at the end?'
      },
      code: [
        '<span class="tok-key">function</span> <span class="tok-fn">double</span>(n) {',
        '  <span class="tok-key">return</span> n * <span class="tok-num">2</span>;',
        '}',
        '',
        '<span class="tok-fn">console</span>.log(<span class="tok-fn">double</span>(<span class="tok-num">3</span>) + <span class="tok-num">1</span>);'
      ].join('\n'),
      options: ['6', '7', '8', 'NaN'],
      correct: 1,
      explain: {
        'zh-Hant': '函數會先被呼叫：double(3) 回傳 6。然後才計算外面的 6 + 1，所以結果是 7。記得 return 會把值交回呼叫的位置。',
        en: 'The call happens first: double(3) returns 6. Then the outer expression evaluates 6 + 1, giving 7. return hands that value back to the place where the function was called.'
      }
    },
    {
      prompt: {
        'zh-Hant': '預設的 sort() 會印出哪一個陣列？',
        en: 'Which array does the default sort() print?'
      },
      code: [
        '<span class="tok-key">const</span> nums = [<span class="tok-num">10</span>, <span class="tok-num">9</span>, <span class="tok-num">1</span>];',
        '<span class="tok-fn">console</span>.log(nums.<span class="tok-fn">sort</span>());'
      ].join('\n'),
      options: ['[1, 9, 10]', '[1, 10, 9]', '[10, 9, 1]', 'TypeError'],
      correct: 1,
      explain: {
        'zh-Hant': '沒有比較函數時，sort() 會先把元素轉成字串，再按 Unicode 順序比較，所以 "1" 排在 "10" 前面。要按數值排序，可寫 <code>nums.sort((a, b) =&gt; a - b)</code>。',
        en: 'Without a compare function, sort() converts items to strings and compares their UTF-16 code units — so "1" comes before "10". For numeric order, use <code>nums.sort((a, b) =&gt; a - b)</code>.'
      }
    }
  ];

  const messages = {
    'zh-Hant': {
      question: '第 {n} / {total} 題',
      completed: '已完成 {total} 題',
      correct: '答對了！',
      incorrect: '差一點點',
      next: '下一題 →',
      seeScore: '查看成績 →',
      tryAgain: '再挑戰一次',
      perfectTitle: '輸出預測高手！',
      strongTitle: '很不錯，觀察力很強！',
      keepTitle: '再練一次，手感會更好。',
      perfectText: '你連型別轉換和排序的小陷阱都看穿了。繼續保持「先預測，再執行」的好習慣！',
      strongText: '大部分細節都抓到了。回去看看剛才的解釋，再挑戰一次就能全對。',
      keepText: '看清楚每個運算子如何運作，再試一次一定更有把握。記得先說出你的預測。'
    },
    en: {
      question: 'Question {n} of {total}',
      completed: '{total} questions completed',
      correct: 'Correct!',
      incorrect: 'Not quite',
      next: 'Next question →',
      seeScore: 'See my score →',
      tryAgain: 'Try again',
      perfectTitle: 'Output-prediction champion!',
      strongTitle: 'Sharp eye — nicely done!',
      keepTitle: 'One more round will make it stick.',
      perfectText: 'You saw through every type-coercion and sorting trap. Keep up the predict-first habit!',
      strongText: 'You caught most of the details. Revisit the explanations and take another run at a perfect score.',
      keepText: 'Look closely at how each operator behaves, then try again. Say your prediction out loud first.'
    }
  };

  const quizPosition = document.getElementById('quiz-position');
  const quizDots = document.getElementById('quiz-dots');
  const quizBody = document.getElementById('quiz-body');
  const quizPrompt = document.getElementById('quiz-prompt');
  const quizCode = document.getElementById('quiz-code');
  const quizOptions = document.getElementById('quiz-options');
  const quizFeedback = document.getElementById('quiz-feedback');
  const quizNext = document.getElementById('quiz-next');
  const quizResult = document.getElementById('quiz-result');
  const resultBadge = document.getElementById('result-badge');
  const resultValue = document.getElementById('result-value');
  const resultTitle = document.getElementById('result-title');
  const resultText = document.getElementById('result-text');
  const quizRetry = document.getElementById('quiz-retry');

  const quiz = {
    index: 0,
    answers: Array(questions.length).fill(null)
  };

  let quizInitialized = false;
  let quizFinished = false;

  function message(key, values = {}) {
    const template = messages[currentLang][key] || '';
    return template.replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? ''));
  }

  function renderDots() {
    quizDots.innerHTML = questions.map((question, index) => {
      const classes = ['quiz-dot'];
      const answer = quiz.answers[index];
      if (answer !== null) {
        classes.push(answer === question.correct ? 'is-correct' : 'is-wrong');
      } else if (index === quiz.index && !quizFinished) {
        classes.push('is-current');
      }
      return `<span class="${classes.join(' ')}"></span>`;
    }).join('');
  }

  function renderFeedback(isCorrect, question) {
    quizFeedback.className = `quiz-feedback ${isCorrect ? 'is-correct' : 'is-wrong'}`;
    quizFeedback.innerHTML = [
      `<span class="feedback-icon" aria-hidden="true">${isCorrect ? '✓' : '×'}</span>`,
      '<div>',
      `<p class="feedback-title">${isCorrect ? message('correct') : message('incorrect')}</p>`,
      `<p class="feedback-text">${question.explain[currentLang]}</p>`,
      '</div>'
    ].join('');
    quizFeedback.hidden = false;
  }

  function renderQuestion() {
    quizFinished = false;
    quizResult.hidden = true;
    quizBody.hidden = false;

    const question = questions[quiz.index];
    const answer = quiz.answers[quiz.index];

    quizPosition.textContent = message('question', { n: quiz.index + 1, total: questions.length });
    renderDots();
    quizPrompt.textContent = question.prompt[currentLang];
    quizCode.innerHTML = question.code;
    quizOptions.innerHTML = '';

    question.options.forEach((option, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'quiz-option';
      button.dataset.option = String(index);

      const key = document.createElement('span');
      key.className = 'option-key';
      key.setAttribute('aria-hidden', 'true');
      key.textContent = 'ABCD'[index];

      const label = document.createElement('span');
      label.textContent = option;

      button.append(key, label);

      if (answer !== null) {
        button.disabled = true;
        if (index === question.correct) button.classList.add('is-correct');
        if (index === answer && answer !== question.correct) button.classList.add('is-wrong');
      } else {
        button.addEventListener('click', () => chooseAnswer(index));
      }

      quizOptions.append(button);
    });

    if (answer !== null) {
      renderFeedback(answer === question.correct, question);
      quizNext.hidden = false;
      quizNext.textContent = quiz.index === questions.length - 1 ? message('seeScore') : message('next');
    } else {
      quizFeedback.hidden = true;
      quizFeedback.innerHTML = '';
      quizNext.hidden = true;
      quizNext.textContent = '';
    }
  }

  function chooseAnswer(index) {
    if (quiz.answers[quiz.index] !== null) return;
    quiz.answers[quiz.index] = index;
    renderQuestion();
    quizNext.focus({ preventScroll: true });
  }

  function renderResult() {
    quizFinished = true;
    quizBody.hidden = true;
    quizResult.hidden = false;

    const total = questions.length;
    const score = quiz.answers.reduce((sum, answer, index) => {
      return sum + (answer === questions[index].correct ? 1 : 0);
    }, 0);
    const percent = Math.round((score / total) * 100);

    quizPosition.textContent = message('completed', { total });
    renderDots();

    resultBadge.style.setProperty('--score', String(percent));
    resultValue.innerHTML = `${score}<small>/${total}</small>`;

    let titleKey = 'keepTitle';
    let textKey = 'keepText';
    if (score === total) {
      titleKey = 'perfectTitle';
      textKey = 'perfectText';
    } else if (score >= Math.ceil(total * 0.6)) {
      titleKey = 'strongTitle';
      textKey = 'strongText';
    }

    resultTitle.textContent = message(titleKey);
    resultText.textContent = message(textKey);
    quizRetry.textContent = message('tryAgain');
  }

  quizNext.addEventListener('click', () => {
    if (quiz.answers[quiz.index] === null) return;
    if (quiz.index < questions.length - 1) {
      quiz.index += 1;
      renderQuestion();
      const firstOption = quizOptions.querySelector('.quiz-option');
      if (firstOption) firstOption.focus({ preventScroll: true });
    } else {
      renderResult();
      quizRetry.focus({ preventScroll: true });
    }
  });

  quizRetry.addEventListener('click', () => {
    quiz.index = 0;
    quiz.answers.fill(null);
    renderQuestion();
    const firstOption = quizOptions.querySelector('.quiz-option');
    if (firstOption) firstOption.focus({ preventScroll: true });
  });

  if (quizBody && quizOptions) {
    quizInitialized = true;
    renderQuestion();
  }

  /* Initialize language state and saved progress. */
  setLanguage(currentLang, false);
  updateProgress();
})();
