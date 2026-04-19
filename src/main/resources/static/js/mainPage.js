document.addEventListener("DOMContentLoaded", () => {
    let deleteButtons = document.querySelectorAll(".deleteTask");
    deleteButtons.forEach(b => {
        b.addEventListener("click", deleteTask);
    })

    let newTaskModal = document.getElementById("newTaskModal"),
        taskFilterModal = document.getElementById("taskFilterModal"),
        taskUpdateModal = document.getElementById("taskUpdateModal"),
        newTaskButton = document.querySelector(".newTask"), taskFilterButton = document.querySelector(".filter"),
        submitFilter = document.querySelector(".submitTaskFilter"),
        taskUpdateButton = document.querySelectorAll(".updateTask");

    // document.querySelector("details").addEventListener("click", () => {
    //     console.log("clicked");
    //     let summary = document.querySelector("summary");
    //     summary.style.height ="200px";
    // })

    newTaskButton.addEventListener("click", () => newTaskModal.classList.add("show"));
    taskFilterButton.addEventListener("click", () => taskFilterModal.classList.add("show"));



    window.addEventListener("click", (e) => {
        let targetElement = e.target;
        if (newTaskModal.classList.contains("show") && !newTaskModal.contains(targetElement) && !newTaskButton.contains(targetElement)) newTaskModal.classList.remove("show");
        if (taskUpdateModal.classList.contains("show") && !taskUpdateModal.contains(e.target)) taskUpdateModal.classList.remove("show");
        if (taskFilterModal.classList.contains("show") && ((!taskFilterModal.contains(targetElement) && !taskFilterButton.contains(targetElement)) || submitFilter.contains(targetElement))) taskFilterModal.classList.remove("show");

        closeModals((output) => { // bug : نمیشه دو بار پشت سر هم ازش استفاده کرد
            if (newTaskModal.classList.contains("show") && output) newTaskModal.classList.remove("show");
            if (taskFilterModal.classList.contains("show") && output) taskFilterModal.classList.remove("show");
            if (taskUpdateModal.classList.contains("show") && output) taskUpdateModal.classList.remove("show");
        })

    });

    taskUpdateButton.forEach(u => {
        u.addEventListener("click", (e) => {
            e.stopPropagation();
            let title = document.getElementById("inputTitleUpdate"),
                description = document.getElementById("inputDescriptionUpdate"),
                deadline = document.getElementById("inputDeadLineUpdate"),
                status = document.querySelector("input[name=status]:checked");
            title.value = "";
            description.value = "";
            deadline.value = "";
            if (status)
                status.checked = false;
            title.setAttribute("placeholder", e.target.dataset.taskTitle);
            description.setAttribute("placeholder", e.target.dataset.taskDescription);
            let oldDeadline = document.getElementById("oldDeadline"), oldStatus = document.getElementById("oldStatus");
            e.currentTarget.dataset.taskDeadline = e.currentTarget.dataset.taskDeadline.replace("T", " ");
            oldDeadline.textContent = "old deadline: " + e.currentTarget.dataset.taskDeadline;
            oldStatus.textContent = "old status: " + e.target.dataset.taskStatus;
            taskUpdateModal.classList.add("show");
            // window.addEventListener("click", (e) => {
            //     if (taskUpdateModal.classList.contains("show") && !taskUpdateModal.contains(e.target) && !u.contains(e.target)) taskUpdateModal.classList.remove("show");
            // })
        })
    });

    taskUpdateModal.addEventListener("click", (e) => {
        e.stopPropagation();
    });

    document.querySelector(".submitNewTask").addEventListener("click", newTask);
    submitFilter.addEventListener("click", tasksFilter);
    document.querySelector(".taskUpdate").addEventListener("click", updateTask);
})

function closeModals(callback) {
    let output = false;
    let newTaskClose = document.querySelectorAll(".newTaskClose"),
        taskFilterClose = document.querySelectorAll(".taskFilterClose"),
        taskUpdateClose = document.querySelectorAll(".taskUpdateClose");
    const handleEvent = () => {
        output = true;
        newTaskClose.forEach(b => b.removeEventListener("click", handleEvent));
        taskFilterClose.forEach(b => b.removeEventListener("click", handleEvent));
        taskUpdateClose.forEach(b => b.removeEventListener("click", handleEvent));
        callback(output);
    };
    newTaskClose.forEach(b => b.addEventListener("click", handleEvent));
    taskFilterClose.forEach(b => b.addEventListener("click", handleEvent));
    taskUpdateClose.forEach(b => b.addEventListener("click", handleEvent));
    if (newTaskClose.length === 0 && taskFilterClose.length === 0 && taskUpdateClose.length === 0) callback(output);
}

function tasksFilter() {
    const apiUrl = `/page/get_all/apply`;
    let form = new FormData(document.getElementById("taskFilterForm"));
    fetch(apiUrl, {method: "post", body: form})
        .then(response => {
            if (!response.ok) {
                alert("failed filter operation");
                return Promise.reject();
            }
            return response.json();
        }).then(data => {
        let body = document.querySelector("body");
        if (body.querySelector("#nothing")) {
            body.querySelector("#nothing").remove();
        }
        if (data.empty) {
            let nothing = document.createElement("p");
            nothing.textContent = "There are no tasks to show";
            nothing.style.fontWeight = "bold";
            nothing.style.fontSize = "25px";
            nothing.style.color = "red";
            nothing.style.textAlign = "center";
            nothing.style.marginTop = "30px";
            nothing.setAttribute("id", "nothing");
            body.appendChild(nothing);
        }
        updatedTasksAfterFilter(data.content);
    })
        .catch(_ => {
            alert("failed filter operation");
        })
}

function updatedTasksAfterFilter(tasks) {
    const list = document.getElementById("taskList");
    list.innerHTML = "";
    tasks.forEach(item => {
        const li = document.createElement("li");
        li.setAttribute("id", "task");
        li.innerHTML = `
            <details>
                <summary>
                    <span class="taskId">ID:${item.id}</span>
                    <span class="taskTitle">${item.title}</span>
                    <span class="taskStatus ${item.status === 'COMPLETED' ? 'status-notstarted' : 'status-completed'}">
                        ${item.status}
                    </span>
                </summary>
                <div class="details">
                    <p><b>CreatedAt: </b>${item.createdAt}</p>
                    <p><b>Description: </b>${item.description}</p>
                    <p><b>UpdatedAt: </b>${item.updatedAt}</p>
                    <p><b>DeadlineAt: </b>${item.deadlineAt}</p>
                </div>
                <div class="buttons">
                    <button class="red-btn deleteTask" data-task-id="${item.id}">Delete</button>
                    <button class="blue-btn updateTask" data-task-id="${item.id}">Update</button>
                    <br>
                </div>
            </details>
        `;
        list.appendChild(li);
    });
}


function newTask(event) {
    const apiUrl = `/page/get_all/save`;
    let form = new FormData(document.getElementById("newTaskForm"));
    fetch(apiUrl, {method: "post", body: form})
        .then(response => {
            if (!response.ok) {
                alert("failed save operation");
                return Promise.reject();
            }
            window.location.href = "/page/get_all";
        })
        .catch(_ => {
            alert("failed save operation");
        })
}

function deleteTask(event) {
    const taskId = event.target.dataset.taskId;
    const apiUrl = `/page/get_all/delete/${taskId}`;
    console.log(taskId);
    fetch(apiUrl, {method: "delete"})
        .then(response => {
            if (!response.ok) {
                alert("failed delete operation");
                console.log(response.status);
                return Promise.reject("");
            }
            alert("task deleted:  " + taskId);
            // fetch("page/get_all", {method: "get"})
            //     .then()
        })
        .catch(_ => {
            alert("failed delete operation");
        })
}

function updateTask(event) {
    const taskId = event.target.dataset.taskId;
    const apiUrl = `/page/get_all/update`;
    let form = new FormData(document.getElementById("taskUpdateForm"));
    console.log(taskId);
    form.append("id", taskId);
    fetch(apiUrl, {method: "post", body: form})
        .then(response => {
            if (!response.ok) {
                alert("failed update operation");
                console.log(response.status);
                return Promise.reject("");
            }
            window.location.href = "/page/get_all";
        })
        .catch(_ => {
            alert("failed update operation");
        })

}