let timetable = [];
const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

document.getElementById("addButton").addEventListener("click", addTimetable);
document.getElementById("downloadButton").addEventListener("click", downloadCSV);
document.getElementById("printButton").addEventListener("click", () => window.print());
document.getElementById("clearButton").addEventListener("click", clearTimetable);

function addTimetable() {
    const day = document.getElementById("day").value;
    const time = document.getElementById("time").value;
    const subject = document.getElementById("subject").value.trim();
    const faculty = document.getElementById("faculty").value.trim();
    const room = document.getElementById("room").value.trim();

    if (!day || !time || !subject || !faculty || !room) {
        alert("Please fill all the fields!");
        return;
    }

    const exists = timetable.some(item => item.day === day && item.time === time);
    if (exists) {
        alert("This time slot is already occupied!");
        return;
    }

    timetable.push({ day, time, subject, faculty, room });
    displayTimetable();

    ["day", "time", "subject", "faculty", "room"].forEach(id => {
        document.getElementById(id).value = "";
    });
}

function displayTimetable() {
    const tableBody = document.getElementById("tableBody");
    tableBody.innerHTML = "";

    const sorted = [...timetable].sort((a, b) => {
        const dayDifference = days.indexOf(a.day) - days.indexOf(b.day);
        return dayDifference || a.time.localeCompare(b.time);
    });

    if (sorted.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6">No timetable generated yet.</td></tr>';
        return;
    }

    sorted.forEach(item => {
        const index = timetable.indexOf(item);
        const row = document.createElement("tr");

        [item.day, item.time, item.subject, item.faculty, item.room].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.addEventListener("click", () => editTimetable(index));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.addEventListener("click", () => deleteTimetable(index));

        actionCell.append(editButton, deleteButton);
        row.appendChild(actionCell);
        tableBody.appendChild(row);
    });
}

function deleteTimetable(index) {
    if (confirm("Do you want to delete this entry?")) {
        timetable.splice(index, 1);
        displayTimetable();
    }
}

function editTimetable(index) {
    const item = timetable[index];
    document.getElementById("day").value = item.day;
    document.getElementById("time").value = item.time;
    document.getElementById("subject").value = item.subject;
    document.getElementById("faculty").value = item.faculty;
    document.getElementById("room").value = item.room;
    timetable.splice(index, 1);
    displayTimetable();
    document.getElementById("subject").focus();
}

function clearTimetable() {
    if (confirm("Are you sure you want to clear the entire timetable?")) {
        timetable = [];
        displayTimetable();
    }
}

function downloadCSV() {
    if (timetable.length === 0) {
        alert("No timetable data available!");
        return;
    }

    const headers = ["Day", "Time", "Subject", "Faculty", "Room"];
    const rows = timetable.map(item => [
        item.day, item.time, item.subject, item.faculty, item.room
    ]);

    const csv = [headers, ...rows].map(row =>
        row.map(value => '"' + String(value).replace(/"/g, '""') + '"').join(",")
    ).join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Weekly_Timetable.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}
