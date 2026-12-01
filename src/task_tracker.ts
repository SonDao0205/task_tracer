import * as fs from "node:fs";
import * as path from "node:path";

type TaskStatus = "todo" | "in-progress" | "done";

interface Task {
  id: number;
  description: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

const TASKS_FILE = path.join(process.cwd(), "tasks.json");

function readTasks(): Task[] {
  if (!fs.existsSync(TASKS_FILE)) {
    fs.writeFileSync(TASKS_FILE, "[]", "utf-8");
    return [];
  }

  const raw = fs.readFileSync(TASKS_FILE, "utf-8").trim();
  if (!raw) {
    return [];
  }

  try {
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data) ? (data as Task[]) : [];
  } catch {
    throw new Error("File tasks.json bị lỗi định dạng JSON.");
  }
}

function writeTasks(tasks: Task[]): void {
  fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2), "utf-8");
}

function addTask(description: string | undefined): void {
  if (!description || description.trim() === "") {
    console.error('Lỗi: Vui lòng nhập mô tả task. Ví dụ: add "Buy groceries"');
    process.exitCode = 1;
    return;
  }

  const tasks = readTasks();
  const nextId = tasks.length > 0 ? Math.max(...tasks.map((t) => t.id)) + 1 : 1;
  const now = new Date().toISOString();

  const newTask: Task = {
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

function deleteTask(idArg: string | undefined): void {
  if (!idArg) {
    console.error("Lỗi: Vui lòng nhập ID của task cần xoá. Ví dụ: delete 1");
    process.exitCode = 1;
    return;
  }

  const id = Number(idArg);
  if (!Number.isInteger(id) || id <= 0) {
    console.error(
      `Lỗi: ID không hợp lệ "${idArg}". ID phải là số nguyên dương.`,
    );
    process.exitCode = 1;
    return;
  }

  const tasks = readTasks();
  const updatedTasks = tasks.filter((task) => task.id !== id);

  if (updatedTasks.length === tasks.length) {
    console.error(`Không tìm thấy task có ID: ${id}`);
    process.exitCode = 1;
    return;
  }

  writeTasks(updatedTasks);
  console.log(`Task deleted successfully (ID: ${id})`);
}

const args = process.argv.slice(2);
const command = args[0];

switch (command) {
  case "add":
    addTask(args[1]);
    break;
  case "delete":
    deleteTask(args[1]);
    break;
  default:
    console.log("Command not available!");
    break;
}
