const isTeacherPage = document.querySelector("#add-teacher-form") !== null;

const settings = isTeacherPage
    ? {
        apiUrl: "/api/teachers",
        singular: "Teacher",
        fields: ["name", "email", "subject"],
        displayFields: ["_id", "name", "email", "subject"],
        filterFields: ["_id"],
        pageSize: 5,
        pagination: document.querySelector("#teacher-pagination"),
        form: document.querySelector("#add-teacher-form"),
        rows: document.querySelector("#teacher-rows"),
        searchForm: document.querySelector(".search-form"),
        searchInput: document.querySelector("#teacher-search"),
        resetButton: document.querySelector("#reset-teacher-search"),
        modal: document.querySelector("#edit-teacher-modal"),
        editForm: document.querySelector("#edit-teacher-form"),
        closeButton: document.querySelector("#close-teacher-modal"),
        cancelButton: document.querySelector("#cancel-teacher-modal"),
    }
    : {
        apiUrl: "/api/students",
        singular: "Student",
        fields: ["name", "email", "course", "yearLevel"],
        displayFields: ["_id", "name", "email", "course", "yearLevel"],
        filterFields: ["_id"],
        pageSize: 5,
        pagination: document.querySelector("#student-pagination"),
        form: document.querySelector("#add-student-form"),
        rows: document.querySelector("#student-rows"),
        searchForm: document.querySelector(".search-form"),
        searchInput: document.querySelector("#search"),
        resetButton: document.querySelector("#reset-search"),
        modal: document.querySelector("#edit-student-modal"),
        editForm: document.querySelector("#edit-student-form"),
        closeButton: document.querySelector("#close-edit-modal"),
        cancelButton: document.querySelector("#cancel-edit-modal"),
    };

let editingRecordId = null;
let currentPage = 1;

function showError(error) {
    window.alert(error.message || "Something went wrong. Please try again.");
}

async function request(url, options) {
    const response = await fetch(url, options);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.error || data.message || "Request failed");
    }

    return data;
}

function createActionButton(label, className, handler) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = label;
    button.addEventListener("click", handler);
    return button;
}

function renderRecords(records) {
    settings.rows.replaceChildren();

    if (!records.length) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = settings.displayFields.length + 2;
        cell.textContent = `No ${settings.singular.toLowerCase()}s found.`;
        row.appendChild(cell);
        settings.rows.appendChild(row);
        return;
    }

    records.forEach((record) => {
        const row = document.createElement("tr");
        settings.displayFields.forEach((field) => {
            const cell = document.createElement("td");
            cell.textContent = record[field];
            row.appendChild(cell);
        });

        const editCell = document.createElement("td");
        editCell.appendChild(createActionButton("Edit", "action-button", () => openEditModal(record)));
        row.appendChild(editCell);

        const deleteCell = document.createElement("td");
        deleteCell.appendChild(createActionButton("Delete", "action-button", () => deleteRecord(record)));
        row.appendChild(deleteCell);
        settings.rows.appendChild(row);
    });
}

function renderPagination(totalRecords) {
    if (!settings.pageSize) return;

    const totalPages = Math.max(1, Math.ceil(totalRecords / settings.pageSize));
    currentPage = Math.min(currentPage, totalPages);
    settings.pagination.replaceChildren();

    if (totalRecords <= settings.pageSize) return;

    const firstPageInGroup = Math.floor((currentPage - 1) / 3) * 3 + 1;
    const lastPageInGroup = Math.min(firstPageInGroup + 2, totalPages);
    const addPageButton = (label, page, disabled = false, active = false) => {
        const button = createActionButton(label, "pagination-button", () => {
            currentPage = page;
            loadRecords(settings.searchInput.value);
        });
        button.disabled = disabled;
        button.classList.toggle("active", active);
        settings.pagination.appendChild(button);
    };

    addPageButton("Previous", currentPage - 1, currentPage === 1);
    for (let page = firstPageInGroup; page <= lastPageInGroup; page += 1) {
        addPageButton(String(page), page, false, page === currentPage);
    }
    addPageButton("Next", currentPage + 1, currentPage === totalPages);
}

async function loadRecords(query = "", resetPage = false) {
    try {
        const response = await request(settings.apiUrl);
        const records = Array.isArray(response.data) ? response.data : [];
        const term = query.trim().toLowerCase();
        const filteredRecords = term
            ? records.filter((record) => settings.filterFields.some((field) =>
                String(record[field]).toLowerCase().includes(term)))
            : records;
        if (resetPage) currentPage = 1;

        if (settings.pageSize) {
            const totalPages = Math.max(1, Math.ceil(filteredRecords.length / settings.pageSize));
            currentPage = Math.min(currentPage, totalPages);
        }

        const pageRecords = settings.pageSize
            ? filteredRecords.slice((currentPage - 1) * settings.pageSize, currentPage * settings.pageSize)
            : filteredRecords;
        renderRecords(pageRecords);
        renderPagination(filteredRecords.length);
    } catch (error) {
        showError(error);
    }
}

function openEditModal(record) {
    editingRecordId = record._id;
    settings.fields.forEach((field) => {
        settings.editForm.elements[field].value = record[field];
    });
    settings.modal.showModal();
    settings.editForm.elements[settings.fields[0]].focus();
}

function closeEditModal() {
    settings.modal.close();
    editingRecordId = null;
}

settings.form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(settings.form));

    if (!isTeacherPage) data.yearLevel = Number(data.yearLevel);

    try {
        await request(settings.apiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });
        settings.form.reset();
        loadRecords(settings.searchInput.value);
    } catch (error) {
        showError(error);
    }
});

settings.editForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!editingRecordId) return;

    const data = Object.fromEntries(new FormData(settings.editForm));
    if (!isTeacherPage) data.yearLevel = Number(data.yearLevel);

    try {
        await request(`${settings.apiUrl}/${editingRecordId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });
        closeEditModal();
        loadRecords(settings.searchInput.value);
    } catch (error) {
        showError(error);
    }
});

async function deleteRecord(record) {
    if (!window.confirm(`Delete ${record.name}?`)) return;

    try {
        await request(`${settings.apiUrl}/${record._id}`, { method: "DELETE" });
        loadRecords(settings.searchInput.value);
    } catch (error) {
        showError(error);
    }
}

settings.searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    loadRecords(settings.searchInput.value, true);
});

settings.resetButton.addEventListener("click", () => {
    settings.searchInput.value = "";
    loadRecords("", true);
    settings.searchInput.focus();
});

settings.closeButton.addEventListener("click", closeEditModal);
settings.cancelButton.addEventListener("click", closeEditModal);
loadRecords();
