import * as fs from "node:fs";
import * as path from "node:path";
const TASKS_FILE = path.join(process.cwd(), "tasks.json");
function readTasks() {
    if (!fs.existsSync(TASKS_FILE)) {
        fs.writeFileSync(TASKS_FILE, "[]", "utf-8");
        return [];
    }
    const raw = fs.readFileSync(TASKS_FILE, "utf-8").trim();
    if (!raw) {
        return [];
    }
    try {
        const data = JSON.parse(raw);
        return Array.isArray(data) ? data : [];
    }
    catch {
        throw new Error("File tasks.json bị lỗi định dạng JSON.");
    }
}
function writeTasks(tasks) {
    fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2), "utf-8");
}
function addTask(description) {
    if (!description || description.trim() === "") {
        console.error('Lỗi: Vui lòng nhập mô tả task. Ví dụ: add "Buy groceries"');
        process.exitCode = 1;
        return;
    }
    const tasks = readTasks();
    const nextId = tasks.length > 0 ? Math.max(...tasks.map((t) => t.id)) + 1 : 1;
    const now = new Date().toISOString();
    const newTask = {
        id: nextId,
        description: description.trim(),
        status: "todo",
        createdAt: now,
        updatedAt: now,
    };
    tasks.push(newTask);
    writeTasks(tasks);
    console.log(`Task added successfully (ID: ${newTask.id})`);
}
const args = process.argv.slice(2);
const command = args[0];
switch (command) {
    case "add":
        addTask(args[1]);
        break;
    default:
        console.log("Command not available!");
        break;
}
