const intercalairesPdf = "/documents/intercalaires-communiquer-reflechir-periode1.pdf";

const periodCategories = [
    {
        domain: "communicate",
        title: "Vocabulaire",
        code: "VOC",
        presentationPage: 1,
        evaluationPage: 2,
        exercises: [
            { name: "Cartes" },
            { name: "Catégorisation" },
            { name: "Associer", start: "/exercices/association/index.html" },
            { name: "Détails" }
        ]
    },
    {
        domain: "communicate",
        title: "Compréhension",
        code: "COMP",
        presentationPage: 3,
        evaluationPage: 4,
        exercises: [
            { name: "Phrases" },
            { name: "Associer" },
            { name: "Séquences" },
            { name: "Consignes" }
        ]
    },
    {
        domain: "communicate",
        title: "Phonologie",
        code: "PHONO",
        presentationPage: 5,
        evaluationPage: 6,
        exercises: [
            { name: "Scander" },
            { name: "Entendre" },
            { name: "Recomposer" },
            { name: "Compléter" }
        ]
    },
    {
        domain: "communicate",
        title: "Alphabet",
        code: "ALPH",
        presentationPage: 7,
        evaluationPage: 8,
        exercises: [
            { name: "Cartes" },
            { name: "Comptine" },
            { name: "Tri" },
            { name: "Graphisme" }
        ]
    },
    {
        domain: "think",
        title: "Numération",
        code: "NUM",
        presentationPage: 9,
        evaluationPage: 10,
        exercises: [
            { name: "Collections" },
            { name: "Tri" },
            { name: "Dénombrement" },
            { name: "Comptine" }
        ]
    },
    {
        domain: "think",
        title: "Cognition",
        code: "COGN",
        presentationPage: 11,
        evaluationPage: 12,
        exercises: [
            { name: "Mémory", start: "/exercices/memory/index.html" },
            { name: "Intrus", start: "/exercices/intrus/index.html" },
            { name: "Topologie" },
            { name: "Reproduction" }
        ]
    },
    {
        domain: "think",
        title: "Géométrie",
        code: "GÉOM",
        presentationPage: 13,
        evaluationPage: 14,
        exercises: [
            { name: "Tri" },
            { name: "Tableaux" },
            { name: "Grandeurs" },
            { name: "Silhouettes" }
        ]
    },
    {
        domain: "think",
        title: "Faire",
        code: "FAIRE",
        presentationPage: 15,
        evaluationPage: 16,
        exercises: [
            { name: "Graphisme" },
            { name: "Découper" },
            { name: "Coller" },
            { name: "Modeler" }
        ]
    }
];

function createExerciseItem(category, exercise) {
    const item = document.createElement("li");
    const details = document.createElement("details");
    details.className = "exercise-item";
    details.classList.add(exercise.start ? "exercise-item--available" : "exercise-item--unavailable");

    const summary = document.createElement("summary");
    const label = document.createElement("span");
    label.className = "exercise-label";
    label.textContent = exercise.name;
    const hint = document.createElement("span");
    hint.className = "exercise-access-hint";
    hint.textContent = exercise.start ? "Disponible" : "Non disponible";
    summary.append(label, hint);

    const actions = document.createElement("div");
    actions.className = "exercise-actions";

    const presentation = document.createElement("a");
    presentation.href = `${intercalairesPdf}#page=${category.presentationPage}`;
    presentation.target = "_blank";
    presentation.rel = "noopener";
    presentation.textContent = "Présentation";

    const evaluation = document.createElement("a");
    evaluation.href = `${intercalairesPdf}#page=${category.evaluationPage}`;
    evaluation.target = "_blank";
    evaluation.rel = "noopener";
    evaluation.textContent = "Évaluation";

    const start = document.createElement(exercise.start ? "a" : "button");
    if (exercise.start) {
        start.href = exercise.start;
        start.textContent = "Commencer";
    } else {
        start.type = "button";
        start.disabled = true;
        start.textContent = "Commencer";
    }

    actions.append(presentation, evaluation, start);
    details.append(summary, actions);
    item.append(details);
    return item;
}

function renderPeriodTree() {
    const categoryIndexes = { communicate: 0, think: 0 };
    periodCategories.forEach((category) => {
        const container = document.getElementById(`${category.domain}-categories`);
        if (!container) {
            return;
        }

        categoryIndexes[category.domain] += 1;
        const categoryItem = document.createElement("li");
        categoryItem.className = "category";
        const heading = document.createElement("h3");
        const index = document.createElement("span");
        index.className = "category-index";
        index.textContent = String(categoryIndexes[category.domain]).padStart(2, "0");
        heading.append(index, document.createTextNode(category.title));

        const exerciseList = document.createElement("ul");
        exerciseList.className = "exercise-list";
        category.exercises.forEach((exercise) => {
            exerciseList.append(createExerciseItem(category, exercise));
        });

        categoryItem.append(heading, exerciseList);
        container.append(categoryItem);
    });
}

document.addEventListener("click", (event) => {
    const summary = event.target.closest(".exercise-item > summary");
    if (!summary) {
        return;
    }

    document.querySelectorAll(".exercise-item[open]").forEach((openExercise) => {
        if (openExercise !== summary.parentElement) {
            openExercise.open = false;
        }
    });
});

renderPeriodTree();
