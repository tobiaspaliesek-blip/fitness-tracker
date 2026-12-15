let currentSession = {
    name: "",
    date: "",
    exercises: []
};

let editingSessionId = null;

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

    const localDate = new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
    );

    document.getElementById("workoutDate").value =
        localDate.toISOString().slice(0, 16);
}


function openExerciseModal(muscle) {
    const modal = document.getElementById("exerciseModal");
    const modalTitle = document.getElementById("modalTitle");
    const exerciseList = document.getElementById("exerciseList");

    modalTitle.textContent = "Cviky – " + muscle;
    exerciseList.innerHTML = "";

    exercises[muscle].forEach(function(exercise) {
        exerciseList.innerHTML += `
            <button type="button"
                onclick="selectExercise('${exercise}', '${muscle}')">
                ${exercise}
            </button>
        `;
    });

    modal.style.display = "flex";
}

function closeExerciseModal() {
    document.getElementById("exerciseModal").style.display = "none";
}

function selectExercise(name, muscle) {
    addExercise(name, muscle);
    closeExerciseModal();
}


function addExercise(name, muscle) {
    currentSession.exercises.push({
        name: name,
        muscle: muscle,
        sets: [{ weight: "", reps: "" }]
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

                    <label>Hmotnosť (kg):</label>
                    <input type="number" min="0" step="0.5"
                        value="${set.weight}"
                        onchange="updateSet(${index}, ${setIndex}, 'weight', this.value)">

                    <label>Počet opakovaní:</label>
                    <input type="number" min="1"
                        value="${set.reps}"
                        onchange="updateSet(${index}, ${setIndex}, 'reps', this.value)">
                </div>
            `;
        });
    });
}


// PRIDANIE SÉRIE
function addSet(index) {
    currentSession.exercises[index].sets.push({
        weight: "",
        reps: ""
    });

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
    const date = document.getElementById("workoutDate").value;

    if (!name || !date || currentSession.exercises.length === 0) {
        alert("Vyplň názov, dátum a pridaj aspoň jeden cvik.");
        return;
    }

    for (const exercise of currentSession.exercises) {
        if (exercise.sets.length === 0 ||
            exercise.sets.some(set => set.weight === "" || set.reps === "" ||
                Number(set.reps) < 1 || Number(set.weight) < 0)) {
            alert("Vyplň správne hmotnosť a počet opakovaní pri každej sérii.");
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

    const records = {};

    sessions.forEach(function(session) {
        session.exercises.forEach(function(exercise) {
            exercise.sets.forEach(function(set) {
                const weight = Number(set.weight);

                if (set.weight === "" || !Number.isFinite(weight)) {
                    return;
                }

                if (!records[exercise.name] || weight > records[exercise.name].weight) {
                    records[exercise.name] = {
                        weight: weight,
                        date: session.date
                    };
                }
            });
        });
    });

    const exerciseNames = Object.keys(records);

    if (exerciseNames.length === 0) {
        recordsContainer.innerHTML =
            "<p>Zatiaľ nemáš zaznamenané žiadne rekordy.</p>";
        return;
    }

    recordsContainer.innerHTML = "";

    exerciseNames.forEach(function(name) {
        const record = records[name];

        recordsContainer.innerHTML += `
            <div class="record-card">
                <div>
                    <h4>${name}</h4>
                    <p>Osobný rekord</p>
                </div>

                <div class="record-weight">
                    ${record.weight} kg
                </div>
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

    const months = [
        "Január", "Február", "Marec", "Apríl",
        "Máj", "Jún", "Júl", "August",
        "September", "Október", "November", "December"
    ];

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
            plugins: {
                legend: {
                    labels: {
                        color: "#ffffff"
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: "#9ca3af"
                    },
                    grid: {
                        display: false
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: "#9ca3af",
                        precision: 0,
                        stepSize: 1
                    },
                    grid: {
                        color: "#374151"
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
                                            <strong>${set.weight} kg</strong>
                                            <strong>${set.reps} opak.</strong>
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
    document.getElementById("workoutDate").value = session.date;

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
    const selectedExercise =
        document.getElementById("exerciseChartSelect").value;

    const sessions =
        JSON.parse(localStorage.getItem("trainingSessions")) || [];

    const labels = [];
    const weights = [];

    sessions.forEach(function(session) {
        const exercise = session.exercises.find(function(item) {
            return item.name === selectedExercise;
        });

        if (exercise) {
            const maxWeight = Math.max(
                ...exercise.sets.map(set => Number(set.weight) || 0)
            );

            labels.push(
                new Date(session.date).toLocaleDateString("sk-SK")
            );

            weights.push(maxWeight);
        }
    });


    const ctx = document.getElementById("exerciseChart");
const chartContainer = document.getElementById("chartContainer");

if (exerciseChart) {
    exerciseChart.destroy();
    exerciseChart = null;
}

if (!selectedExercise || weights.length === 0) {
    chartContainer.style.display = "none";
    return;
}

chartContainer.style.display = "block";

    exerciseChart = new Chart(ctx, {
        type: "line",

        data: {
            labels: labels,
            datasets: [{
                label: "Najvyššia hmotnosť (kg)",
                data: weights,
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
                legend: {
                    labels: {
                        color: "#ffffff"
                    }
                }
            },

            scales: {
                x: {
                    ticks: {
                        color: "#9ca3af"
                    },
                    grid: {
                        color: "#374151"
                    }
                },

                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: "Hmotnosť (kg)",
                        color: "#ffffff"
                    },
                    ticks: {
                        color: "#9ca3af"
                    },
                    grid: {
                        color: "#374151"
                    }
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