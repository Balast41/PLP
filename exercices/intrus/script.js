(() => {
  "use strict";

  // Pause avant de passer à la question suivante (en millisecondes)
  const DELAI_MS = 1500;

  const choicesEl = document.getElementById("choices");
  const progressEl = document.getElementById("progress");
  const srEl = document.getElementById("sr");
  const nextButton = document.getElementById("next-exercise");
  const errorEl = document.getElementById("exercise-error");

  let questions = [];
  let index = 0;
  let exercise = null;

  function shuffle(array) {
    const a = [...array];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const isImagePath = (s) => /\.(png|jpe?g|gif|svg|webp)$/i.test(s);

  // Normalise un élément de données (texte, emoji, chemin d'image ou { image, alt })
  // en { image, text, label } où label sert aux lecteurs d'écran.
  function normalize(item) {
    if (item && typeof item === "object") {
      return {
        image: item.image,
        text: item.texte || "",
        label: item.alt || item.texte || "image",
        value: item
      };
    }
    if (isImagePath(item)) return { image: item, text: "", label: "image", value: item };
    return { image: null, text: item, label: item, value: item };
  }

  function isSameChoice(left, right) {
    if (left === right) return true;
    if (left && right && typeof left === "object" && typeof right === "object") {
      return left.image === right.image;
    }
    return normalize(left).label === normalize(right).label;
  }

  function buildChoices(items) {
    return shuffle(items.map(normalize));
  }

  function makeButton(item) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice";
    if (item.image) {
      const img = document.createElement("img");
      img.src = item.image;
      img.alt = item.label;
      btn.append(img);
    } else {
      btn.textContent = item.text;
    }
    btn.addEventListener("click", () => answer(item));
    btn._item = item;
    return btn;
  }

  function showQuestion() {
    progressEl.textContent = `Question ${index + 1} / ${questions.length}`;
    srEl.textContent = "";
    choicesEl.innerHTML = "";
    buildChoices(questions[index]).forEach((item) => choicesEl.append(makeButton(item)));
  }

  async function answer(item) {
    const buttons = [...choicesEl.children];
    buttons.forEach((button) => { button.disabled = true; });
    try {
      const result = await ExerciseGenerator.submitAnswer(exercise.identifiant, item.value);
      buttons.forEach((button) => {
        if (isSameChoice(button._item.value, result.bonne_reponse)) button.classList.add("correct");
      });
      const solution = typeof result.bonne_reponse === "string"
        ? result.bonne_reponse
        : result.bonne_reponse.alt || result.bonne_reponse.image;
      srEl.textContent = result.correcte
        ? "Bonne réponse."
        : `L'intrus était : ${solution}.`;
      nextButton.hidden = false;
    } catch (error) {
      errorEl.textContent = error.message;
      errorEl.hidden = false;
      buttons.forEach((button) => { button.disabled = false; });
      if (error.status === 401) {
        window.location.assign(`/login.html?next=${encodeURIComponent(window.location.pathname)}`);
      }
    }
  }

  function next() {
    nextButton.hidden = true;
    index++;
    if (index < questions.length) return showQuestion();

  }

  async function start() {
    index = 0;
    nextButton.hidden = true;
    errorEl.hidden = true;
    try {
      exercise = await ExerciseGenerator.generate("intrus");
      questions = [exercise.propositions];
    } catch (error) {
      errorEl.textContent = error.message;
      errorEl.hidden = false;
      choicesEl.replaceChildren();
      return;
    }
    showQuestion();
  }
  nextButton.addEventListener("click", () => {
    if (index < questions.length - 1) {
      next();
    } else{
      window.location.reload();
    }
  });

  start();
})();