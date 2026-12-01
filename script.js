// Corrected Google Apps Script Web App URL (closed the missing quote)
const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbwEGj58P9NeIUeW3wxSa9E607BwL42HxKnIKRjI4ndxsR2Mxwd1cXozWn3EG1PVeD5fbg/exec";

document.getElementById('checkinForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const btn = document.getElementById('submitBtn');
    const responseBox = document.getElementById('response-box');
    const historyList = document.getElementById('history-list');

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const pin = document.getElementById('pin') ? document.getElementById('pin').value.trim() : "";
    const message = document.getElementById('message').value.trim();

    btn.textContent = "そうしんちゅう... (Sending...)";
    btn.disabled = true;
    responseBox.style.display = "none";
    responseBox.style.background = "#eff6ff";
    responseBox.style.borderColor = "#bfdbfe";
    responseBox.style.color = "#1e40af";
    if (historyList) historyList.innerHTML = "";

    const formData = new URLSearchParams();
    formData.append("name", name);
    formData.append("email", email);
    formData.append("pin", pin);
    formData.append("message", message);

    fetch(WEB_APP_URL, {
        method: "POST",
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        if (data.status === "success") {
            responseBox.style.display = "block";
            responseBox.innerHTML = "<strong>うけつけました！(Check-in Recorded)</strong>";
            document.getElementById('message').value = "";

            if (Array.isArray(data.history)) {
                renderHistory(data.history);
            }
        } else {
            throw new Error(data.message || "Unknown error");
        }
    })
    .catch(error => {
        console.error("Error:", error);
        responseBox.style.display = "block";
        responseBox.style.background = "#fee2e2";
        responseBox.style.borderColor = "#fca5a5";
        responseBox.style.color = "#991b1b";
        responseBox.innerHTML = "<strong>エラー (Error!)</strong> Could not connect to the server. Please try again.";
    })
    .finally(() => {
        btn.textContent = "そうしん (Submit Check-in)";
        btn.disabled = false;
    });
});
//------------------------------------------------------------------------------------
document.getElementById('checkHistoryBtn').addEventListener('click', function() {
    const checkBtn = document.getElementById('checkHistoryBtn');
    const responseBox = document.getElementById('response-box');
    const historyList = document.getElementById('history-list');

    const email = document.getElementById('email').value.trim();
    const pin = document.getElementById('pin').value.trim();

    if (!email || !pin) {
        responseBox.style.display = "block";
        responseBox.style.background = "#fef3c7";
        responseBox.style.borderColor = "#fcd34d";
        responseBox.style.color = "#92400e";
        responseBox.innerHTML = "メールアドレスと4けたのばんごうを入れてください。(Please enter your Email and 4-Digit PIN first.)";
        return;
    }

    checkBtn.textContent = "よみこみちゅう... (Loading...)";
    checkBtn.disabled = true;
    responseBox.style.display = "none";
    responseBox.style.background = "#eff6ff";
    responseBox.style.borderColor = "#bfdbfe";
    responseBox.style.color = "#1e40af";
    historyList.innerHTML = "";

    const url = WEB_APP_URL +
        "?email=" + encodeURIComponent(email) +
        "&pin=" + encodeURIComponent(pin);

    fetch(url)
        .then(res => res.json())
        .then(data => {
            if (data.status === "success") {
                responseBox.style.display = "block";
                if (!data.history || data.history.length === 0) {
                    responseBox.innerHTML = "まだチェックインのきろくがありません。(No check-in history found for this Email & PIN.)";
                } else {
                    responseBox.innerHTML = "<strong>これまでのチェックイン (Past Messages): " + data.count + " かい</strong>";
                    renderHistory(data.history);
                }
            } else {
                throw new Error(data.message || "Unknown error");
            }
        })
        .catch(error => {
            console.error("Error:", error);
            responseBox.style.display = "block";
            responseBox.style.background = "#fee2e2";
            responseBox.style.borderColor = "#fca5a5";
            responseBox.style.color = "#991b1b";
            responseBox.innerHTML = "<strong>エラー (Error!)</strong> Could not load history. Please try again.";
        })
        .finally(() => {
            checkBtn.textContent = "りれきをみる (Check Past Messages)";
            checkBtn.disabled = false;
        });
});
//------------------------------------------------------------------------------------
function getTodayStatusHtml(items) {
    const todayStr = getLocalDateString(new Date());
    const checkedInToday = Array.isArray(items) && items.some(item => {
        if (!item || !item.date) return false;
        return String(item.date).slice(0, 10) === todayStr;
    });

    if (checkedInToday) {
        return "<div style='margin-top:6px;font-weight:600;color:#0f766e;'>" +
               "きょうのチェックイン：済み (Checked in today: Yes ✓)" +
               "</div>";
    }

    return "<div style='margin-top:6px;font-weight:600;color:#b45309;'>" +
           "きょうのチェックイン：まだです (Not checked in yet today — ぜひチェックインしてください！)" +
           "</div>";
}

function getLocalDateString(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, "0");
    const d = String(dateObj.getDate()).padStart(2, "0");
    return y + "/" + m + "/" + d;
}
//------------------------------------------------------------------------------------
function renderHistory(items) {
    const historyList = document.getElementById('history-list');
    historyList.innerHTML = "";

    items.forEach(item => {
        const card = document.createElement('div');
        card.className = item.pending ? "history-card pending" : "history-card";

        const badge = item.pending
            ? "<span class='badge-pending'>へんじまち (Pending Reply)</span>"
            : "";

        const replyHtml = item.pending
            ? "<div class='history-waiting'>かくにん中です。(Awaiting instructor's reply...)</div>"
            : "<div class='history-reply'><strong>先生:</strong> " + escapeText(item.reply) + "</div>";

        card.innerHTML =
            "<div class='history-date'>" + escapeText(item.date) + badge + "</div>" +
            "<div class='history-student'>" + escapeText(item.message) + "</div>" +
            replyHtml;

        historyList.appendChild(card);
    });
}

function escapeText(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? "" : String(str);
    return div.innerHTML;
}
