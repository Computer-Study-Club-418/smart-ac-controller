const state = {temp: 24.5, humidity: 48, on: false, setTemp: 23, mode:"冷房", tab:"home", settingsOpen: false, notify: true, low:15, high: 32, loggedIn: false};

//温度などの表記を一括で変える関数
function update() {
    document.getElementById("temp").textContent = state.temp.toFixed(1);
    document.getElementById("humidity").textContent = state.humidity;
    document.getElementById("run").hidden = !state.on;
    document.getElementById("set-temp").textContent = state.setTemp.toFixed(1);
    document.getElementById("ac-state").textContent = state.on ? state.mode + "で運転中" : "停止中";
    document.getElementById("home-screen").hidden = state.tab !== "home";
    document.getElementById("ac-screen").hidden = state.tab !== "ac";
    document.getElementById("screen-title").textContent = state.tab === "home" ? "Home" : "Air Conditioner";
    document.getElementById("settings").hidden = !state.settingsOpen;
    document.getElementById("notify").textContent = state.notify ? "ON" : "OFF";
    document.getElementById("low").textContent = state.low;
    document.getElementById("high").textContent = state.high;
    document.getElementById("login-screen").hidden = state.loggedIn;
    document.getElementById("app").hidden = !state.loggedIn;

    const alertData = getAlert();
    document.getElementById("note").hidden = !alertData;
    if(alertData) {
        document.getElementById("note-text").textContent = alertData.text;
        document.getElementById("note-mode").textContent = alertData.mode;
    }
}

//ページを開いた時にデータを表示するため
update();

//通知からの電源ボタン
document.getElementById("quick-power").addEventListener("click", () => {
    const alertData = getAlert();
    if(state.on && state.mode === alertData.mode) {
        state.on = false;
    } else {
        state.on = true;
        state.mode = alertData.mode;
        state.setTemp = alertData.mode === "暖房" ? 22 : 26;
    }
    update();
    sendCommand(state.on ? modeCodes[state.mode] : "f");
});

//通知用関数
function getAlert() {
    if(!state.notify) return null;
    if(state.temp < state.low) return{text:"室温が低めです", mode:"暖房"};
    if(state.temp > state.high) return{text:"室温が高めです", mode:"冷房"};
    if(state.humidity >= 70) return{text:"湿度が高めです", mode:"除湿"};
    return null;
}

//温度ダウンボタン
document.getElementById("temp-down").addEventListener("click", () => {
    state.setTemp = Math.max(16, state.setTemp -0.5);
    update();
    if(state.on) sendCommand("s")
})

//温度アップボタン
document.getElementById("temp-up").addEventListener("click", () => {
    state.setTemp = Math.min(30, state.setTemp + 0.5);
    update();
    if(state.on) sendCommand("u");
})

//電源ボタン
document.getElementById("power").addEventListener("click", () => {
    state.on = !state.on;
    update();
    sendCommand(state.on ? modeCodes[state.mode] : "f");
})

//暖房ボタンの挙動
document.getElementById("mode-heat").addEventListener("click", () => {
    state.mode = "暖房";
    update();
    if(state.on) sendCommand(modeCodes[state.mode]);
})

//冷房ボタンの挙動
document.getElementById("mode-cool").addEventListener("click", () => {
    state.mode = "冷房";
    update();
    if(state.on) sendCommand(modeCodes[state.mode]);
})

//除湿ボタンの挙動
document.getElementById("mode-dry").addEventListener("click", () => {
    state.mode = "除湿";
    update();
    if(state.on) sendCommand(modeCodes[state.mode]);
})

//ホームボタンの挙動
document.getElementById("tab-home").addEventListener("click", () => {
    state.tab = "home";
    update();
})

//エアコンボタンの挙動
document.getElementById("tab-ac").addEventListener("click", () => {
    state.tab = "ac";
    update();
})

//設定を開く
document.getElementById("open-settings").addEventListener("click", () => {
    state.settingsOpen = true;
    update();
})

//設定を閉じる
document.getElementById("close-settings").addEventListener("click", () => {
    state.settingsOpen = false;
    update();
})

//通知オンオフの切り替え
document.getElementById("notify").addEventListener("click", () => {
    state.notify = !state.notify;
    update();
})

//低温通知温度マイナス
document.getElementById("low-down").addEventListener("click", () => {
    state.low = Math.max(5, state.low - 1);
    update();
})

//低温通知温度プラス
document.getElementById("low-up").addEventListener("click", () => {
    state.low = Math.min(state.high - 1, state.low + 1);
    update();
})

//高温通知温度マイナス
document.getElementById("high-down").addEventListener("click", () => {
    state.high = Math.max(state.low + 1, state.high - 1);
    update();
})

//高温通知温度プラス
document.getElementById("high-up").addEventListener("click", () => {
    state.high = Math.min(40, state.high + 1);
    update();
})

let client = null;

function setStatus(text) {
    document.getElementById("login-status").textContent = text;
}

function saveLogin(host, username, password) {
    const expires = Date.now() + 30 * 24 * 60 * 60 * 1000;
    const data = {host: host, username: username, password: password, expires: expires};
    localStorage.setItem("login", JSON.stringify(data));
}

const modeNames = {h: "暖房", c: "冷房", d: "除湿"};

const modeCodes = {"暖房": "h", "冷房": "c", "除湿": "d"};

function sendCommand(code) {
    if(!client || !client.connected) {
        alert("接続が切れているため、送れませんでした");
        return;
    }
    const data = code === "f" ? {mode: "f"} : {mode: code, temp: state.setTemp};
    client.publish("aircon/command", JSON.stringify(data));
    console.log("送信", JSON.stringify(data));
}

function receive(topic, data) {
    if(topic === "aircon/sensor") {
        if(typeof data.temp === "number") state.temp = data.temp;
        if(typeof data.hum === "number") state.humidity = data.hum;
    }
    if(topic === "aircon/state") {
        if(data.mode === "f") {
            state.on = false;
        } else if(modeNames[data.mode]) {
            state.on = true;
            state.mode = modeNames[data.mode];
            if(typeof data.temp === "number") state.setTemp = data.temp;
        }
    }
    update();
}

function connect(host, username, password) {
    setStatus("接続中...");
    const c = mqtt.connect(`wss://${host}:8084/mqtt`, {
        username: username,
        password: password,
        queueQoSZero: false,
        reconnectPeriod: 3000
    });
    client = c;

    c.on("connect", () => {
        setStatus("");
            state.loggedIn = true;
            update();

            saveLogin(host, username, password);
            document.getElementById("login-pass").value = "";

            c.subscribe(["aircon/sensor", "aircon/state"]);
    })

    c.on("message", (topic, message) => {
        try {
            receive(topic, JSON.parse(message.toString()));
        } catch(error) {
            console.log("読み取れないデータ", topic, error);
        }
    });

    function fail(text) {
        if(client !== c || state.loggedIn) return;
        client = null;
        c.end(true);
        setStatus(text);
    }
    c.on("error", () => fail("ログインできません。入力を確認してください"));
    c.on("close", () => fail("接続できません。接続先を確認してください"))
}

document.getElementById("login-screen").addEventListener("submit", (e) => {
    e.preventDefault();
    if(client) return;
    connect(
        document.getElementById("login-host").value.trim(),
        document.getElementById("login-user").value,
        document.getElementById("login-pass").value
    );
});

document.getElementById("logout").addEventListener("click", () => {
    localStorage.removeItem("login");
    if(client) client.end(true);
    client = null;
    state.loggedIn = false;
    state.settingsOpen = false;
    update();
})

function autoLogin() {
    const text = localStorage.getItem("login");
    if(text === null) return;

    const data = JSON.parse(text);
    if(data.expires < Date.now()) {
        localStorage.removeItem("login");
        return;
    }
    connect(data.host, data.username, data.password);
}
autoLogin();