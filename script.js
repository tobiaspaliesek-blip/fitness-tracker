let currentSession = {
    name: "",
    date: "",
    exercises: []
};

let editingSessionId = null;
let selectedExerciseMuscle = "";

const exercises = {
    "Prsia": ["Bench press", "Tlaky s jednoručkami", "Rozpažovanie"],
    "Chrbát": ["Sťahovanie kladky", "Príťahy v predklone", "Mŕtvy ťah"],
    "Ramená": ["Tlaky na ramená", "Upažovanie", "Predpažovanie"],
    "Biceps": ["Bicepsový zdvih", "Kladivové zdvihy"],
    "Triceps": ["Stláčanie kladky", "Francúzsky tlak"],
    "Nohy": ["Drepy", "Leg press", "Predkopávanie"],
    "Brucho": ["Skracovačky", "Plank", "Zdvíhanie nôh"]
};

function setCurrentDate() {
    const now = new Date();
    const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    const value = localDate.toISOString().slice(0, 16);

    document.getElementById("workoutDateInput").value = value.slice(0, 10);
    document.getElementById("workoutTimeInput").value = value.slice(11, 16);
    syncWorkoutDate();
}

function syncWorkoutDate() {
    const date = document.getElementById("workoutDateInput").value;
    const time = document.getElementById("workoutTimeInput").value;
    document.getElementById("workoutDate").value = date && time ? `${date}T${time}` : "";
}

function isTimedExercise(exercise) {
    return exercise.name.toLowerCase() === "plank";
}

function formatDuration(seconds) {
    const total = Number(seconds) || 0;
    const minutes = Math.floor(total / 60);
    const remainingSeconds = total % 60;
    if (minutes === 0) return `${remainingSeconds} s`;
    if (remainingSeconds === 0) return `${minutes} min`;
    return `${minutes} min ${remainingSeconds} s`;
}


function openExerciseModal(muscle) {
    selectedExerciseMuscle = muscle;
    document.getElementById("modalTitle").textContent = "Cviky – " + muscle;
    const search = document.getElementById("exerciseSearch");
    search.value = "";
    renderExerciseList("");
    document.getElementById("exerciseModal").style.display = "flex";
    search.focus();
}

function renderExerciseList(query) {
    const exerciseList = document.getElementById("exerciseList");
    const normalizedQuery = query.trim().toLocaleLowerCase("sk-SK");
    const matchingExercises = (exercises[selectedExerciseMuscle] || []).filter(name =>
        name.toLocaleLowerCase("sk-SK").includes(normalizedQuery)
    );

    if (matchingExercises.length === 0) {
        exerciseList.innerHTML = "<p class=\"no-exercises-found\">Nenašiel sa žiadny cvik.</p>";
        return;
    }

    exerciseList.innerHTML = matchingExercises.map(name => `
        <button type="button" onclick='selectExercise(${JSON.stringify(name)}, ${JSON.stringify(selectedExerciseMuscle)})'>
            ${name}
        </button>
    `).join("");
}

function filterExerciseList() {
    renderExerciseList(document.getElementById("exerciseSearch").value);
}

function closeExerciseModal() {
    document.getElementById("exerciseModal").style.display = "none";
}

function selectExercise(name, muscle) {
    addExercise(name, muscle);
    closeExerciseModal();
}


function addExercise(name, muscle) {
    const timed = name.toLowerCase() === "plank";
    currentSession.exercises.push({
        name: name,
        muscle: muscle,
        timed: timed,
        sets: [timed ? { durationSeconds: "" } : { weight: "", reps: "" }]
    });

    displayCurrentWorkout();
}

function displayCurrentWorkout() {
    const container = document.getElementById("currentWorkout");

    container.innerHTML = "<h3>Aktuálny tréning</h3>";

    currentSession.exercises.forEach(function(exercise, index) {
        container.innerHTML += `
            <div class="history-item">
                <div class="exercise-title">
    <h4>${exercise.name}</h4>
</div>
                <div id="sets-${index}"></div>

                <button type="button" onclick="addSet(${index})">
                    + Pridať sériu
                </button>
            </div>
        `;

        const setsContainer = document.getElementById(`sets-${index}`);

        exercise.sets.forEach(function(set, setIndex) {
            setsContainer.innerHTML += `
                <div class="set-input-row">
                    <div class="set-input-title">
                        <strong>Séria ${setIndex + 1}</strong>
                        <button type="button" class="remove-set-button"
                            onclick="removeSet(${index}, ${setIndex})">
                            ×
                        </button>
                    </div>

                    ${isTimedExercise(exercise) ? `
                        <label>Trvanie (sekundy):</label>
                        <input type="number" min="1" step="1" inputmode="numeric" pattern="[0-9]*"
                            placeholder="Napr. 45"
                            value="${set.durationSeconds ?? ""}"
                            onchange="updateSet(${index}, ${setIndex}, 'durationSeconds', this.value)">
                    ` : `
                        <label>Hmotnosť (kg):</label>
                        <input type="number" min="0" step="0.5" inputmode="decimal"
                            value="${set.weight ?? ""}"
                            onchange="updateSet(${index}, ${setIndex}, 'weight', this.value)">

                        <label>Počet opakovaní:</label>
                        <input type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off"
                            value="${set.reps ?? ""}"
                            onchange="updateSet(${index}, ${setIndex}, 'reps', this.value)">
                    `}
                </div>
            `;
        });
    });
}


// PRIDANIE SÉRIE
function addSet(index) {
    const exercise = currentSession.exercises[index];
    exercise.sets.push(isTimedExercise(exercise)
        ? { durationSeconds: "" }
        : { weight: "", reps: "" });

    displayCurrentWorkout();
}


// ODSTRÁNENIE SÉRIE
function removeSet(index, setIndex) {
    const exercise = currentSession.exercises[index];

    if (exercise.sets.length === 1) {
        if (!confirm("Tento cvik má iba jednu sériu. Chceš odstrániť celý cvik?")) {
            return;
        }

        currentSession.exercises.splice(index, 1);
    } else {
        exercise.sets.splice(setIndex, 1);
    }

    displayCurrentWorkout();
}

    


function updateSet(index, setIndex, field, value) {
    currentSession.exercises[index].sets[setIndex][field] = value;
}

function removeExercise(index) {
    if (!confirm("Naozaj chceš odstrániť tento cvik?")) {
        return;
    }

    currentSession.exercises.splice(index, 1);
    displayCurrentWorkout();
}

function saveWorkout() {
    const name = document.getElementById("workoutName").value.trim();
    syncWorkoutDate();
    const date = document.getElementById("workoutDate").value;

    if (!name || !date || currentSession.exercises.length === 0) {
        alert("Vyplň názov, dátum a pridaj aspoň jeden cvik.");
        return;
    }

    for (const exercise of currentSession.exercises) {
        const invalidSet = exercise.sets.length === 0 || exercise.sets.some(set => {
            if (isTimedExercise(exercise)) {
                return set.durationSeconds === "" || Number(set.durationSeconds) < 1;
            }
            return set.weight === "" || set.reps === "" ||
                Number(set.reps) < 1 || Number(set.weight) < 0;
        });

        if (invalidSet) {
            alert(isTimedExercise(exercise)
                ? "Vyplň trvanie planku v sekundách pri každej sérii."
                : "Vyplň správne hmotnosť a počet opakovaní pri každej sérii.");
            return;
        }
    }

    const sessions = JSON.parse(localStorage.getItem("trainingSessions")) || [];

    const session = {
        id: editingSessionId ?? Date.now(),
        name: name,
        date: date,
        exercises: currentSession.exercises
    };

    if (editingSessionId !== null) {
        const index = sessions.findIndex(item => item.id === editingSessionId);
        if (index !== -1) {
            sessions[index] = session;
        }
    } else {
        sessions.push(session);
    }

    localStorage.setItem("trainingSessions", JSON.stringify(sessions));

    alert("Tréning bol uložený!");

    resetWorkout();
    displaySessions();
}

function resetWorkout() {
    currentSession = {
        name: "",
        date: "",
        exercises: []
    };

    editingSessionId = null;

    document.getElementById("workoutName").value = "";
    document.getElementById("exerciseList").innerHTML = "";
    document.getElementById("currentWorkout").innerHTML = "";

    setCurrentDate();
}

function updateStatistics() {
    const sessions = JSON.parse(localStorage.getItem("trainingSessions")) || [];

    let totalSets = 0;
    let totalVolume = 0;

    sessions.forEach(function(session) {
        session.exercises.forEach(function(exercise) {
            exercise.sets.forEach(function(set) {
                totalSets++;
                if (isTimedExercise(exercise)) return;

                const weight = Number(set.weight) || 0;
                const reps = Number(set.reps) || 0;

                totalVolume += weight * reps;
            });
        });
    });

    document.getElementById("totalWorkouts").textContent = sessions.length;
    document.getElementById("totalSets").textContent = totalSets;
    document.getElementById("totalVolume").textContent =
        Math.round(totalVolume).toLocaleString("sk-SK") + " kg";

}
function updatePersonalRecords() {
    const sessions = JSON.parse(localStorage.getItem("trainingSessions")) || [];
    const recordsContainer = document.getElementById("personalRecords");
    const selectedMuscle = document.getElementById("recordMuscleFilter")?.value || "";
    const records = {};

    sessions.forEach(function(session) {
        session.exercises.forEach(function(exercise) {
            if (isTimedExercise(exercise)) return;
            if (selectedMuscle && exercise.muscle !== selectedMuscle) return;

            exercise.sets.forEach(function(set) {
                const weight = Number(set.weight);
                if (set.weight === "" || !Number.isFinite(weight)) return;

                if (!records[exercise.name] || weight > records[exercise.name].weight) {
                    records[exercise.name] = {
                        weight: weight,
                        muscle: exercise.muscle,
                        date: session.date
                    };
                }
            });
        });
    });

    const exerciseNames = Object.keys(records);
    if (exerciseNames.length === 0) {
        recordsContainer.innerHTML = "<p>Pre túto svalovú partiu zatiaľ nemáš zaznamenané žiadne rekordy.</p>";
        return;
    }

    recordsContainer.innerHTML = "";
    exerciseNames.forEach(function(name) {
        const record = records[name];
        recordsContainer.innerHTML += `
            <div class="record-card">
                <div>
                    <h4>${name}</h4>
                    <p>${record.muscle} · osobný rekord</p>
                </div>
                <div class="record-weight">${record.weight} kg</div>
            </div>
        `;
    });
}

function updateMuscleVolume() {
    const sessions = JSON.parse(localStorage.getItem("trainingSessions")) || [];
    const container = document.getElementById("muscleVolumeStats");

    const muscleVolumes = {};

    sessions.forEach(function(session) {
        session.exercises.forEach(function(exercise) {
            if (isTimedExercise(exercise)) return;
            const muscle = exercise.muscle;

            if (!muscleVolumes[muscle]) {
                muscleVolumes[muscle] = 0;
            }

            exercise.sets.forEach(function(set) {
                const weight = Number(set.weight) || 0;
                const reps = Number(set.reps) || 0;

                muscleVolumes[muscle] += weight * reps;
            });
        });
    });

    const muscles = Object.entries(muscleVolumes)
        .sort((a, b) => b[1] - a[1]);

    if (muscles.length === 0) {
        container.innerHTML =
            "<p>Zatiaľ nie sú dostupné žiadne údaje.</p>";
        return;
    }

    const maxVolume = Math.max(...muscles.map(item => item[1]));

    container.innerHTML = "";

    muscles.forEach(function(item) {
        const muscle = item[0];
        const volume = item[1];

        const percentage = maxVolume > 0
            ? (volume / maxVolume) * 100
            : 0;

        container.innerHTML += `
            <div class="muscle-stat-card">
                <div class="muscle-stat-header">
                    <strong>${muscle}</strong>
                    <span>${Math.round(volume).toLocaleString("sk-SK")} kg</span>
                </div>

                <div class="muscle-progress">
                    <div class="muscle-progress-fill"
                        style="width: ${percentage}%"></div>
                </div>
            </div>
        `;
    });
}

// MESAČNÝ GRAF TRÉNINGOV
let monthlyWorkoutsChart = null;
let selectedMonthlyYear = new Date().getFullYear();

function changeMonthlyYear(change) {
    selectedMonthlyYear += change;

    if (selectedMonthlyYear > new Date().getFullYear()) {
        selectedMonthlyYear = new Date().getFullYear();
    }

    updateMonthlyWorkoutsChart();
}

function updateMonthlyWorkoutsChart() {
    const sessions = JSON.parse(
        localStorage.getItem("trainingSessions")
    ) || [];

    const months = ["Jan", "Feb", "Mar", "Apr", "Máj", "Jún",
        "Júl", "Aug", "Sep", "Okt", "Nov", "Dec"];

    const counts = Array(12).fill(0);

    sessions.forEach(function(session) {
        const date = new Date(session.date);

        if (
            !isNaN(date.getTime()) &&
            date.getFullYear() === selectedMonthlyYear
        ) {
            counts[date.getMonth()]++;
        }
    });

    document.getElementById("selectedYear").textContent =
        selectedMonthlyYear;

    const ctx = document.getElementById("monthlyWorkoutsChart");

    if (monthlyWorkoutsChart) {
        monthlyWorkoutsChart.destroy();
    }

    monthlyWorkoutsChart = new Chart(ctx, {
        type: "bar",
        plugins: [{
            id: "monthlyChartRightBorder",
            afterDraw(chart) {
                const area = chart.chartArea;
                if (!area) return;
                const context = chart.ctx;
                context.save();
                context.strokeStyle = "#4b5563";
                context.lineWidth = 1;
                context.beginPath();
                context.moveTo(area.right, area.top);
                context.lineTo(area.right, area.bottom);
                context.stroke();
                context.restore();
            }
        }],
        data: {
            labels: months,
            datasets: [{
                label: "Počet tréningov",
                data: counts,
                backgroundColor: "#29AFE0",
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            layout: {
                padding: { left: 0, right: 4, top: 2, bottom: 0 }
            },
            plugins: {
                legend: {
                    labels: {
                        color: "#ffffff"
                    }
                }
            },
            scales: {
                x: {
                    offset: true,
                    ticks: {
                        color: "#9ca3af",
                        autoSkip: false,
                        maxRotation: 0,
                        minRotation: 0,
                        padding: 2,
                        font: { size: 9 }
                    },
                    grid: {
                        display: false,
                        offset: true,
                        drawTicks: false
                    },
                    border: {
                        display: true,
                        color: "#4b5563",
                        width: 1
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: "#9ca3af",
                        precision: 0,
                        stepSize: 1,
                        padding: 3
                    },
                    grid: {
                        color: "#374151",
                        drawTicks: false,
                        drawOnChartArea: true
                    },
                    border: {
                        display: true,
                        color: "#4b5563",
                        width: 1
                    }
                }
            }
        }
    });
}

    
function displaySessions() {
    updateStatistics();
    updateExerciseOptions();
    updatePersonalRecords();
    updateMuscleVolume();
    updateMonthlyWorkoutsChart();
    updateExerciseChart();

    const container = document.getElementById("workoutHistory");
    const sessions = JSON.parse(localStorage.getItem("trainingSessions")) || [];

    container.innerHTML = "";

    if (sessions.length === 0) {
        container.innerHTML = "<p>Zatiaľ nemáš uložené žiadne tréningy.</p>";
        return;
    }

// Načítanie dostupných rokov
const yearFilter = document.getElementById("yearFilter");
const selectedYear = yearFilter.value;

const years = [...new Set(
    sessions.map(session => new Date(session.date).getFullYear())
)].sort((a, b) => b - a);

yearFilter.innerHTML = '<option value="">Všetky roky</option>';

years.forEach(year => {
    yearFilter.innerHTML += `<option value="${year}">${year}</option>`;
});

yearFilter.value = selectedYear;

// Získanie vybraných filtrov
const selectedMuscle = document.getElementById("muscleFilter").value;
const selectedMonth = document.getElementById("monthFilter").value;

// Filtrovanie tréningov
const filteredSessions = sessions.filter(session => {
    const date = new Date(session.date);

    const matchesMuscle = !selectedMuscle ||
        session.exercises.some(exercise => exercise.muscle === selectedMuscle);

    const matchesYear = !yearFilter.value ||
        date.getFullYear().toString() === yearFilter.value;

    const matchesMonth = selectedMonth === "" ||
        date.getMonth().toString() === selectedMonth;

    return matchesMuscle && matchesYear && matchesMonth;
});

if (filteredSessions.length === 0) {
    container.innerHTML = "<p>Nenašli sa žiadne tréningy podľa zvolených filtrov.</p>";
    return;
}

    filteredSessions.slice().reverse().forEach(function(session) {
        const date = new Date(session.date);

        const formattedDate = date.toLocaleDateString("sk-SK");
        const formattedTime = date.toLocaleTimeString("sk-SK", {
            hour: "2-digit",
            minute: "2-digit"
        });

        container.innerHTML += `
            <div class="session-card">
                <div class="session-header">
                    <div>
                        <h3>${session.name}</h3>
                        <p class="session-date">
                            ${formattedDate} | ${formattedTime}
                        </p>
                    </div>
                </div>

                <details class="session-details">
                    <summary>Zobraziť cviky a série</summary>

                    <div class="session-exercises">
                        ${session.exercises.map(exercise => `
                            <div class="session-exercise">
                                <h4>${exercise.name}</h4>

                                <div class="session-sets">
                                    ${exercise.sets.map((set, index) => `
                                        <div class="set-row">
                                            <span>Séria ${index + 1}</span>
                                            ${isTimedExercise(exercise)
                                                ? `<strong class="set-duration">${formatDuration(set.durationSeconds)}</strong>`
                                                : `<strong>${set.weight} kg</strong><strong>${set.reps} opak.</strong>`}
                                        </div>
                                    `).join("")}
                                </div>
                            </div>
                        `).join("")}
                    </div>

                    <div class="session-actions">
                        <button type="button" onclick="editSession(${session.id})">
                            Upraviť
                        </button>

                        <button type="button" class="delete-button"
                            onclick="deleteSession(${session.id})">
                            Odstrániť
                        </button>
                    </div>
                </details>
            </div>
        `;
    });
}

function editSession(id) {
    const sessions = JSON.parse(localStorage.getItem("trainingSessions")) || [];
    const session = sessions.find(item => item.id === id);

    if (!session) return;

    editingSessionId = id;
    currentSession = {
        name: session.name,
        date: session.date,
        exercises: JSON.parse(JSON.stringify(session.exercises))
    };

    document.getElementById("workoutName").value = session.name;
    const savedDate = session.date || "";
    document.getElementById("workoutDateInput").value = savedDate.slice(0, 10);
    document.getElementById("workoutTimeInput").value = savedDate.slice(11, 16);
    syncWorkoutDate();

    displayCurrentWorkout();
    document.getElementById("workoutName").scrollIntoView({ behavior: "smooth" });
}

function deleteSession(id) {
    if (!confirm("Naozaj chceš odstrániť tento tréning? Všetky jeho cviky a série sa odstránia.")) {
        return;
    }

    let sessions = JSON.parse(localStorage.getItem("trainingSessions")) || [];
    sessions = sessions.filter(session => session.id !== id);

    localStorage.setItem("trainingSessions", JSON.stringify(sessions));
    displaySessions();
}

document.addEventListener("DOMContentLoaded", function() {
    setCurrentDate();
    displaySessions();
});
let exerciseChart = null;


// NAPLnenie ZOZNAMU CVIKOV
function updateExerciseOptions() {
    const select = document.getElementById("exerciseChartSelect");
    const sessions = JSON.parse(localStorage.getItem("trainingSessions")) || [];

    const selectedExercise = select.value;
    const exerciseNames = new Set();

    sessions.forEach(function(session) {
        session.exercises.forEach(function(exercise) {
            exerciseNames.add(exercise.name);
        });
    });

    select.innerHTML = '<option value="">Vyber cvik</option>';

    exerciseNames.forEach(function(name) {
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        select.appendChild(option);
    });

    if (exerciseNames.has(selectedExercise)) {
        select.value = selectedExercise;
    }
}


// VYTVORENIE GRAFU
function updateExerciseChart() {
    const selectedExercise = document.getElementById("exerciseChartSelect").value;
    const sessions = JSON.parse(localStorage.getItem("trainingSessions")) || [];
    const chartContainer = document.getElementById("chartContainer");
    const ctx = document.getElementById("exerciseChart");

    if (exerciseChart) {
        exerciseChart.destroy();
        exerciseChart = null;
    }

    if (!selectedExercise) {
        chartContainer.style.display = "none";
        return;
    }

    // Chronologické zoradenie podľa skutočného dátumu aj času tréningu.
    const orderedSessions = sessions.slice().sort((a, b) =>
        new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    const points = [];
    let timedExercise = false;

    orderedSessions.forEach(session => {
        const exercise = session.exercises.find(item => item.name === selectedExercise);
        if (!exercise) return;

        const isTimed = isTimedExercise(exercise);
        timedExercise = isTimed;
        const values = isTimed
            ? exercise.sets.map(set => Number(set.durationSeconds) || 0)
            : exercise.sets.map(set => Number(set.weight) || 0);
        const bestValue = values.length ? Math.max(...values) : 0;
        const date = new Date(session.date);
        if (!Number.isFinite(date.getTime())) return;

        points.push({
            xLabel: [date.toLocaleDateString("sk-SK"), date.toLocaleTimeString("sk-SK", {hour:"2-digit", minute:"2-digit"})],
            date: date.getTime(),
            value: bestValue
        });
    });

    if (points.length === 0) {
        chartContainer.style.display = "none";
        return;
    }

    chartContainer.style.display = "block";
    const unitLabel = timedExercise ? "Najdlhšie trvanie (sekundy)" : "Najvyššia hmotnosť (kg)";

    exerciseChart = new Chart(ctx, {
        type: "line",
        data: {
            labels: points.map(point => point.xLabel),
            datasets: [{
                label: unitLabel,
                data: points.map(point => point.value),
                borderColor: "#29AFE0",
                backgroundColor: "rgba(41, 175, 224, 0.15)",
                borderWidth: 3,
                pointRadius: 5,
                pointBackgroundColor: "#29AFE0",
                tension: 0.3,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { labels: { color: "#ffffff" } },
                tooltip: {
                    callbacks: {
                        title: items => {
                            const point = points[items[0].dataIndex];
                            return new Date(point.date).toLocaleString("sk-SK");
                        },
                        label: item => timedExercise
                            ? ` ${formatDuration(item.raw)}`
                            : ` ${item.raw} kg`
                    }
                }
            },
            scales: {
                x: {
                    ticks: { color: "#9ca3af", maxRotation: 0, autoSkip: true },
                    grid: { color: "#374151" }
                },
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: timedExercise ? "Trvanie (sekundy)" : "Hmotnosť (kg)",
                        color: "#ffffff"
                    },
                    ticks: { color: "#9ca3af" },
                    grid: { color: "#374151" }
                }
            }
        }
    });
}

window.resetHistoryFilters = function() {
    document.getElementById("muscleFilter").value = "";
    document.getElementById("yearFilter").value = "";
    document.getElementById("monthFilter").value = "";

    displaySessions();
};

if ("serviceWorker" in navigator) {
    window.addEventListener("load", function() {
        navigator.serviceWorker.register("./service-worker.js")
            .then(function() {
                console.log("Aplikácia je pripravená na offline režim.");
            })
            .catch(function(error) {
                console.error("Chyba Service Worker:", error);
            });
    });
}