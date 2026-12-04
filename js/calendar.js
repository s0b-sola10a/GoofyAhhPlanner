
/* Category helpers: used by calendar markers and schedule cards. */
function categoryClass(category){
    const map = {
        "学校":"school",
        "課題":"task",
        "勉強":"study",
        "私用":"personal",
        "その他":"other"
    };
    return map[category] || "other";
}

function categoryIcon(category){
    const map = {
        "学校":"🏫",
        "課題":"📝",
        "勉強":"📚",
        "私用":"👤",
        "その他":"📌"
    };
    return map[category] || "📌";
}

/* ==========================================
   School Planner
   calendar.js
   Complete Edition
========================================== */

(() => {

"use strict";


/* =====================================
   State
===================================== */

let currentDate = new Date();

let currentYear =
    currentDate.getFullYear();

let currentMonth =
    currentDate.getMonth();

let selectedDate = null;
let editingScheduleId = null;
let scheduleCategoryFilter = "all";
let scheduleCompletionFilter = "all";


/* =====================================
   Week
===================================== */

const WEEK = [

    "日",
    "月",
    "火",
    "水",
    "木",
    "金",
    "土"

];


/* =====================================
   Date Utils
===================================== */

function pad(value){

    return String(value)
        .padStart(2,"0");

}


function formatDate(
    year,
    month,
    day
){

    return `${year}-${pad(month+1)}-${pad(day)}`;

}


function todayString(){

    const now =
        new Date();

    return formatDate(

        now.getFullYear(),

        now.getMonth(),

        now.getDate()

    );

}


function getDays(
    year,
    month
){

    return new Date(

        year,

        month+1,

        0

    ).getDate();

}


function getFirstDay(
    year,
    month
){

    return new Date(

        year,

        month,

        1

    ).getDay();

}


/* =====================================
   Schedule
===================================== */

function getSchedules(){

    if(

        window.DataAPI &&

        typeof DataAPI.getSchedules ===
        "function"

    ){

        return DataAPI.getSchedules();

    }

    return [];

}


function getSchedulesByDate(
    date
){

    return getSchedules()

        .filter(item =>

            String(item.date || "") ===
            String(date || "")

        )

        .sort((a,b) =>

            String(a.time || "")
                .localeCompare(
                    String(b.time || "")
                )

        );

}


/* =====================================
   Calendar
===================================== */

function renderCalendar(){

    const calendar =

        document.getElementById(
            "calendar"
        );


    if(!calendar){

        console.warn(
            "Calendar: #calendar が見つかりません。"
        );

        return;

    }


    const firstDay =

        getFirstDay(

            currentYear,

            currentMonth

        );


    const totalDays =

        getDays(

            currentYear,

            currentMonth

        );


    const today =

        todayString();


    let html = "";


    /* =================================
       Calendar Header
    ================================= */

    html += `

        <div class="calendarHeader">

            <button
                id="prevMonthButton"
                type="button"
                aria-label="前の月"
            >

                ◀

            </button>


            <h2>

                ${currentYear}年
                ${currentMonth + 1}月

            </h2>


            <button
                id="nextMonthButton"
                type="button"
                aria-label="次の月"
            >

                ▶

            </button>

        </div>

    `;


    /* =================================
       Calendar Grid
    ================================= */

    html += `

        <div class="calendarGrid">

    `;


    /* =================================
       Week
    ================================= */

    WEEK.forEach(day => {

        html += `

            <div class="calendarWeek">

                ${day}

            </div>

        `;

    });


    /* =================================
       Previous Empty Cells
    ================================= */

    for(
        let i = 0;
        i < firstDay;
        i++
    ){

        html += `

            <div
                class="calendarCell empty"
            ></div>

        `;

    }


    /* =================================
       Days
    ================================= */

    for(
        let day = 1;
        day <= totalDays;
        day++
    ){

        const date =

            formatDate(

                currentYear,

                currentMonth,

                day

            );


        const events =

            getSchedulesByDate(
                date
            );


        /* -----------------------------
           Today
        ----------------------------- */

        const isToday =

            date === today;


        /* -----------------------------
           Selected
        ----------------------------- */

        const isSelected =

            date === selectedDate;


        /* -----------------------------
           Classes
        ----------------------------- */

        let cellClass =

            "calendarCell";


        if(isToday){

            cellClass +=
                " today";

        }


        if(isSelected){

            cellClass +=
                " selected";

        }


        /* -----------------------------
           Cell
        ----------------------------- */

        html += `

            <div

                class="${cellClass}"

                data-date="${date}"

                role="button"

                tabindex="0"

                aria-label="${date}"

            >

                <div class="dayNumber">

                    ${day}

                </div>

        `;


        /* -----------------------------
           Event Count
        ----------------------------- */

        if(events.length){

            html += `

                <div class="eventDot" title="${events.length}件の予定">
                    <span>${events.length}</span>
                    <span class="eventDotMarks">
                        ${[...new Set(events.map(event => categoryClass(event.category)))].slice(0,3).map(kind => `<i class="eventMark eventMark-${kind}"></i>`).join("")}
                    </span>
                </div>

            `;

        }


        html += `

            </div>

        `;

    }


    /* =================================
       Next Empty Cells
    ================================= */

    const usedCells =

        firstDay +
        totalDays;


    const totalCells =

        Math.ceil(
            usedCells / 7
        ) * 7;


    const remaining =

        totalCells -
        usedCells;


    for(
        let i = 0;
        i < remaining;
        i++
    ){

        html += `

            <div
                class="calendarCell empty"
            ></div>

        `;

    }


    html += `

        </div>

    `;


    calendar.innerHTML =
        html;


    bindCalendarEvents();

}


/* =====================================
   Schedule List
===================================== */

function renderScheduleList(date){
    selectedDate = date;
    const list = document.getElementById("scheduleList");
    if(!list) return;

    const allSchedules = getSchedulesByDate(date);
    const schedules = allSchedules.filter(item => {
        const categoryMatch = scheduleCategoryFilter === "all" || (item.category || "その他") === scheduleCategoryFilter;
        const completed = Boolean(item.completed);
        const statusMatch = scheduleCompletionFilter === "all" ||
            (scheduleCompletionFilter === "completed" && completed) ||
            (scheduleCompletionFilter === "active" && !completed);
        return categoryMatch && statusMatch;
    });

    if(!schedules.length){
        const hasAny = allSchedules.length > 0;
        list.innerHTML = `<div class="emptyMessage">${hasAny ? "条件に一致する予定はありません" : "この日の予定はありません"}</div>`;
        bindScheduleFilterEvents();
        return;
    }

    list.innerHTML = schedules.map(item => `
        <div class="scheduleItem scheduleCategory-${categoryClass(item.category)} ${item.completed ? "scheduleCompleted" : ""}">
            <div class="scheduleItemTop">
                <div class="scheduleItemMain">
                    <strong>${escapeHTML(item.title || "")}</strong>
                    <small>${escapeHTML(item.time || "時間未設定")}</small>
                </div>
                <span class="scheduleCategoryBadge">${categoryIcon(item.category)} ${escapeHTML(item.category || "その他")}</span>
            </div>
            ${item.memo ? `<p class="scheduleMemoText">${escapeHTML(item.memo)}</p>` : ""}
            <div class="scheduleActions scheduleActionsWithComplete">
                <button type="button" class="completeScheduleButton ${item.completed ? "isCompleted" : ""}" data-id="${escapeHTML(item.id)}" aria-pressed="${Boolean(item.completed)}">${item.completed ? "✓ 完了済み" : "✓ 完了にする"}</button>
                <button type="button" class="secondaryButton editScheduleButton" data-id="${escapeHTML(item.id)}">編集</button>
                <button type="button" class="dangerButton deleteScheduleButton" data-id="${escapeHTML(item.id)}">削除</button>
            </div>
        </div>
    `).join("");

    bindScheduleDeleteButtons();
    bindScheduleEditButtons();
    bindScheduleCompleteButtons();
    bindScheduleFilterEvents();
}

function bindScheduleCompleteButtons(){
    document.querySelectorAll(".completeScheduleButton").forEach(button => {
        button.addEventListener("click", () => {
            const item = DataAPI.getSchedule(button.dataset.id);
            if(!item) return;
            const result = DataAPI.updateSchedule(item.id, {completed: !Boolean(item.completed)});
            if(result === false){
                alert("予定の完了状態を保存できませんでした。");
                return;
            }
            renderScheduleList(selectedDate);
            renderTodaySchedule();
            renderNextSchedule();
        });
    });
}

function bindScheduleFilterEvents(){
    const category = document.getElementById("scheduleCategoryFilter");
    const status = document.getElementById("scheduleCompletionFilter");
    if(category && category.value !== scheduleCategoryFilter) category.value = scheduleCategoryFilter;
    if(status && status.value !== scheduleCompletionFilter) status.value = scheduleCompletionFilter;
    if(category && category.dataset.bound !== "true"){
        category.dataset.bound = "true";
        category.addEventListener("change", () => {
            scheduleCategoryFilter = category.value;
            renderScheduleList(selectedDate);
        });
    }
    if(status && status.dataset.bound !== "true"){
        status.dataset.bound = "true";
        status.addEventListener("change", () => {
            scheduleCompletionFilter = status.value;
            renderScheduleList(selectedDate);
        });
    }
}


/* =====================================
   HTML Escape
===================================== */

function escapeHTML(value){

    return String(value ?? "")

        .replace(/&/g,"&amp;")

        .replace(/</g,"&lt;")

        .replace(/>/g,"&gt;")

        .replace(/"/g,"&quot;")

        .replace(/'/g,"&#039;");

}


/* =====================================
   Schedule Delete Buttons
===================================== */

function bindScheduleDeleteButtons(){

    document

        .querySelectorAll(
            ".deleteScheduleButton"
        )

        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    deleteSchedule(

                        Number(
                            button.dataset.id
                        )

                    );

                }
            );

        });

}


function bindScheduleEditButtons(){
    document.querySelectorAll(".editScheduleButton").forEach(button => {
        button.addEventListener("click", () => {
            const item = window.DataAPI?.getSchedule?.(button.dataset.id);
            if(!item) return;
            editingScheduleId = item.id;
            document.getElementById("scheduleDate").value = item.date || selectedDate || todayString();
            document.getElementById("scheduleTime").value = item.time || "";
            document.getElementById("scheduleTitle").value = item.title || "";
            document.getElementById("scheduleMemo").value = item.memo || "";
            const categoryInput = document.getElementById("scheduleCategory");
            if(categoryInput){
                const savedCategory = item.category || "その他";
                // 保存済み分類が選択肢に存在することを確認してから選択する。
                const hasOption = Array.from(categoryInput.options).some(option => option.value === savedCategory);
                categoryInput.value = hasOption ? savedCategory : "その他";
                categoryInput.dispatchEvent(new Event("change", { bubbles:true }));
            }
            const heading = document.getElementById("scheduleFormHeading");
            const submit = document.getElementById("addScheduleButton");
            const cancel = document.getElementById("cancelScheduleEditButton");
            if(heading) heading.textContent = "予定を編集";
            if(submit) submit.textContent = "変更を保存";
            if(cancel) cancel.style.display = "block";
            document.getElementById("scheduleForm")?.scrollIntoView({behavior:"smooth",block:"start"});
            document.getElementById("scheduleTitle")?.focus();
        });
    });
}

function resetScheduleFormMode(){
    editingScheduleId = null;
    const heading = document.getElementById("scheduleFormHeading");
    const submit = document.getElementById("addScheduleButton");
    const cancel = document.getElementById("cancelScheduleEditButton");
    if(heading) heading.textContent = "予定を追加";
    if(submit) submit.textContent = "予定を追加";
    if(cancel) cancel.style.display = "none";
}

/* =====================================
   Calendar Events
===================================== */

function bindCalendarEvents(){

    /* =================================
       Previous Month
    ================================= */

    const prev =

        document.getElementById(
            "prevMonthButton"
        );


    if(prev){

        prev.onclick = () => {

            currentMonth--;


            if(
                currentMonth < 0
            ){

                currentMonth = 11;

                currentYear--;

            }


            renderCalendar();

        };

    }


    /* =================================
       Next Month
    ================================= */

    const next =

        document.getElementById(
            "nextMonthButton"
        );


    if(next){

        next.onclick = () => {

            currentMonth++;


            if(
                currentMonth > 11
            ){

                currentMonth = 0;

                currentYear++;

            }


            renderCalendar();

        };

    }


    /* =================================
       Date Cells
    ================================= */

    document

        .querySelectorAll(
            ".calendarCell[data-date]"
        )

        .forEach(cell => {


            const selectDate = () => {

                /* -------------------------
                   Selected Date
                ------------------------- */

                selectedDate =

                    cell.dataset.date;


                /* -------------------------
                   Schedule Date Input
                ------------------------- */

                const dateInput =

                    document.getElementById(
                        "scheduleDate"
                    );


                if(dateInput){

                    dateInput.value =
                        selectedDate;

                }


                /* -------------------------
                   Calendar Redraw
                ------------------------- */

                renderCalendar();


                /* -------------------------
                   Schedule List
                ------------------------- */

                renderScheduleList(
                    selectedDate
                );

            };


            /* -----------------------------
               Click
            ----------------------------- */

            cell.addEventListener(
                "click",
                selectDate
            );


            /* -----------------------------
               Keyboard
            ----------------------------- */

            cell.addEventListener(
                "keydown",
                event => {

                    if(

                        event.key ===
                        "Enter"

                        ||

                        event.key ===
                        " "

                    ){

                        event.preventDefault();

                        selectDate();

                    }

                }
            );

        });

}


/* =====================================
   Add Schedule
===================================== */

function addSchedule(
    schedule
){

    if(

        window.DataAPI &&

        typeof DataAPI.addSchedule ===
        "function"

    ){

        DataAPI.addSchedule(
            schedule
        );

    }


    /*
     * 追加した日付を選択状態にする
     */

    if(schedule?.date){

        selectedDate =
            schedule.date;

    }


    renderCalendar();


    if(selectedDate){

        renderScheduleList(
            selectedDate
        );

    }

}


/* =====================================
   Delete Schedule
===================================== */

function deleteSchedule(
    id
){

    if(

        window.DataAPI &&

        typeof DataAPI.deleteSchedule ===
        "function"

    ){

        DataAPI.deleteSchedule(
            id
        );

    }


    renderCalendar();


    if(selectedDate){

        renderScheduleList(
            selectedDate
        );

    }

}


/* =====================================
   Schedule Form
===================================== */

function bindScheduleForm(){
    const form = document.getElementById("scheduleForm");
    if(!form) return;

    // 画面切替などで初期化が複数回行われても、送信処理は一度だけ設定する。
    if(form.dataset.calendarBound === "true") return;
    form.dataset.calendarBound = "true";

    const cancelEditButton = document.getElementById("cancelScheduleEditButton");
    if(cancelEditButton){
        cancelEditButton.addEventListener("click", () => {
            form.reset();
            resetScheduleFormMode();
            const dateInput = document.getElementById("scheduleDate");
            if(dateInput) dateInput.value = selectedDate || todayString();
        });
    }

    // onsubmit を直接設定し、送信イベントが確実に処理されるようにする。
    form.onsubmit = function(event){
        event.preventDefault();

        const date = document.getElementById("scheduleDate")?.value || "";
        const time = document.getElementById("scheduleTime")?.value || "";
        const title = document.getElementById("scheduleTitle")?.value.trim() || "";
        const memo = document.getElementById("scheduleMemo")?.value.trim() || "";
        const categorySelect = document.getElementById("scheduleCategory");
        const category = categorySelect?.selectedOptions?.[0]?.value || categorySelect?.value || "その他";

        if(!date || !title){
            alert("日付とタイトルを入力してください");
            return;
        }

        try{
            if(editingScheduleId !== null){
                const result = DataAPI.updateSchedule(editingScheduleId, {date,time,title,memo,category});
                if(result === false) throw new Error("予定の更新に失敗しました。");
                // 更新後の保存値を読み直し、分類が反映されているか確認する。
                const savedItem = DataAPI.getSchedule(editingScheduleId);
                if(savedItem && savedItem.category !== category){
                    throw new Error(`分類の保存確認に失敗しました（指定:${category} / 保存:${savedItem.category || "その他"}）。`);
                }
            } else {
                const result = DataAPI.addSchedule({id:Date.now(),date,time,title,memo,category});
                if(result === false) throw new Error("予定の保存に失敗しました。");
            }

            // 追加・編集した日付にカレンダーを移動して、結果を即時表示する。
            selectedDate = date;
            const parsedDate = new Date(date + "T00:00:00");
            if(!Number.isNaN(parsedDate.getTime())){
                currentYear = parsedDate.getFullYear();
                currentMonth = parsedDate.getMonth();
            }
            renderCalendar();
            renderScheduleList(selectedDate);
            renderTodaySchedule();
            renderNextSchedule();

            form.reset();
            resetScheduleFormMode();
            const dateInput = document.getElementById("scheduleDate");
            if(dateInput) dateInput.value = selectedDate || todayString();
        }catch(error){
            console.error("予定の保存処理でエラーが発生しました:", error);
            alert("予定を保存できませんでした。もう一度お試しください。\n\n" + (error?.message || "原因不明のエラー"));
        }
    };
}


/* =====================================
   Today Schedule
===================================== */

function renderTodaySchedule(){

    const container =

        document.getElementById(
            "todaySchedule"
        );


    if(!container){

        return;

    }


    const today =
        todayString();


    const schedules =

        getSchedulesByDate(
            today
        );


    if(!schedules.length){

        container.innerHTML = `

            <div class="emptyMessage">

                今日の予定はありません

            </div>

        `;

        return;

    }


    container.innerHTML =

        schedules

            .map(item => `

                <div class="scheduleItem scheduleCategory-${categoryClass(item.category)}">

                    <div class="scheduleItemTop">
                        <strong>${escapeHTML(item.title)}</strong>
                        <span class="scheduleCategoryBadge">${categoryIcon(item.category)} ${escapeHTML(item.category || "その他")}</span>
                    </div>

                    <small>

                        ${escapeHTML(
                            item.time ||
                            "--:--"
                        )}

                    </small>


                    ${
                        item.memo
                            ? `
                                <p>
                                    ${escapeHTML(
                                        item.memo
                                    )}
                                </p>
                            `
                            : ""
                    }

                </div>

            `)

            .join("");

}


/* =====================================
   Next Schedule
===================================== */

function renderNextSchedule(){

    const container =

        document.getElementById(
            "nextSchedule"
        );


    if(!container){

        return;

    }


    const now =
        new Date();


    const schedules =

        getSchedules()

            .map(item => {

                const datetime =

                    new Date(

                        `${item.date}T${
                            item.time ||
                            "23:59"
                        }`

                    );


                return {
                    item,
                    datetime
                };

            })


            .filter(data => {

                return (

                    !Number.isNaN(
                        data.datetime.getTime()
                    )

                    &&

                    data.datetime >=
                    now

                );

            })


            .sort((a,b) => {

                return (

                    a.datetime -
                    b.datetime

                );

            });


    if(!schedules.length){

        container.innerHTML = `

            <div class="emptyMessage">

                今後の予定はありません

            </div>

        `;

        return;

    }


    const next =
        schedules[0].item;


    container.innerHTML = `

        <div
            class="scheduleItem todayCard scheduleCategory-${categoryClass(next.category)}"
        >

            <div class="scheduleItemTop">
                <strong>${escapeHTML(next.title)}</strong>
                <span class="scheduleCategoryBadge">${categoryIcon(next.category)} ${escapeHTML(next.category || "その他")}</span>
            </div>

            <small>

                ${escapeHTML(
                    next.date
                )}

                ${

                    next.time

                        ? ` ${
                            escapeHTML(
                                next.time
                            )
                        }`

                        : ""

                }

            </small>


            ${
                next.memo

                    ? `

                        <p>

                            ${escapeHTML(
                                next.memo
                            )}

                        </p>

                    `

                    : ""
            }

        </div>

    `;

}


/* =====================================
   Refresh
===================================== */

function refreshCalendar(){

    renderCalendar();


    if(!selectedDate){

        selectedDate =
            todayString();

    }


    renderScheduleList(
        selectedDate
    );


    /*
     * 選択日をフォームへ反映
     */

    const dateInput =

        document.getElementById(
            "scheduleDate"
        );


    if(dateInput){

        dateInput.value =
            selectedDate;

    }


    renderTodaySchedule();

    renderNextSchedule();

}


/* =====================================
   Initialize
===================================== */

function init(){

    /*
     * 初期選択日は今日
     */

    if(!selectedDate){

        selectedDate =
            todayString();

    }


    /*
     * 初期表示日
     */

    currentDate =
        new Date();


    currentYear =
        currentDate.getFullYear();


    currentMonth =
        currentDate.getMonth();


    /*
     * 日付入力
     */

    const dateInput =

        document.getElementById(
            "scheduleDate"
        );


    if(dateInput){

        dateInput.value =
            selectedDate;

    }


    /*
     * 初期描画
     */

    renderCalendar();


    renderScheduleList(
        selectedDate
    );


    bindScheduleForm();


    renderTodaySchedule();

    renderNextSchedule();

}


/* =====================================
   Public API
===================================== */

window.CalendarAPI = {

    init,

    refreshCalendar,

    renderCalendar,

    renderScheduleList,

    renderTodaySchedule,

    renderNextSchedule,

    addSchedule,

    deleteSchedule

};


/* =====================================
   Auto Initialize
===================================== */

if(
    document.readyState ===
    "loading"
){

    document.addEventListener(
        "DOMContentLoaded",
        () => {

            if(
                document.getElementById(
                    "calendar"
                )
            ){

                init();

            }

        },
        {
            once:true
        }
    );

}
else{

    if(
        document.getElementById(
            "calendar"
        )
    ){

        init();

    }

}


/* =====================================
   End
===================================== */

})();