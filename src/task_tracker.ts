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

function parseTaskId(idArg: string | undefined, example: string): number | null {
  if (!idArg) {
    console.error(`Lỗi: Vui lòng nhập ID của task. Ví dụ: ${example}`);
    process.exitCode = 1;
    return null;
  }

  const id = Number(idArg);
  if (!Number.isInteger(id) || id <= 0) {
    console.error(
      `Lỗi: ID không hợp lệ "${idArg}". ID phải là số nguyên dương.`,
    );
    process.exitCode = 1;
    return null;
  }

  return id;
}

function deleteTask(idArg: string | undefined): void {
  const id = parseTaskId(idArg, "delete 1");
  if (id === null) {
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

function updateTask(
  idArg: string | undefined,
  description: string | undefined,
): void {
  const id = parseTaskId(idArg, 'update 1 "Buy groceries and cook dinner"');
  if (id === null) {
    return;
  }

  if (!description || description.trim() === "") {
    console.error(
      'Lỗi: Vui lòng nhập mô tả mới cho task. Ví dụ: update 1 "Buy groceries and cook dinner"',
    );
    process.exitCode = 1;
    return;
  }

  const tasks = readTasks();
  const task = tasks.find((t) => t.id === id);

  if (!task) {
    console.error(`Không tìm thấy task có ID: ${id}`);
    process.exitCode = 1;
    return;
  }

  task.description = description.trim();
  task.updatedAt = new Date().toISOString();

  writeTasks(tasks);
  console.log(`Task updated successfully (ID: ${id})`);
}

function markTaskStatus(
  idArg: string | undefined,
  status: Extract<TaskStatus, "in-progress" | "done">,
): void {
  const id = parseTaskId(idArg, `mark-${status} 1`);
  if (id === null) {
    return;
  }

  const tasks = readTasks();
  const task = tasks.find((t) => t.id === id);

  if (!task) {
    console.error(`Không tìm thấy task có ID: ${id}`);
    process.exitCode = 1;
    return;
  }

  task.status = status;
  task.updatedAt = new Date().toISOString();

  writeTasks(tasks);
  console.log(`Task marked as ${status} (ID: ${id})`);
}

const VALID_STATUSES: readonly TaskStatus[] = ["todo", "in-progress", "done"];

function listTasks(statusArg: string | undefined): void {
  if (
    statusArg !== undefined &&
    !VALID_STATUSES.includes(statusArg as TaskStatus)
  ) {
    console.error(
      `Lỗi: Trạng thái không hợp lệ "${statusArg}". Chỉ hỗ trợ: todo, in-progress, done.`,
    );
    process.exitCode = 1;
    return;
  }

  const tasks = readTasks();
  const filteredTasks =
    statusArg === undefined
      ? tasks
      : tasks.filter((task) => task.status === statusArg);

  if (filteredTasks.length === 0) {
    console.log(
      statusArg === undefined
        ? "Danh sách task đang trống."
        : `Không có task nào có trạng thái "${statusArg}".`,
    );
    return;
  }

  for (const task of filteredTasks) {
    console.log(`[${task.id}] (${task.status}) ${task.description}`);
  }
}

const args = process.argv.slice(2);
const command = args[0];

switch (command) {
  case "add":
    addTask(args[1]);
    break;
  case "update":
    updateTask(args[1], args[2]);
    break;
  case "delete":
    deleteTask(args[1]);
    break;
  case "mark-in-progress":
    markTaskStatus(args[1], "in-progress");
    break;
  case "mark-done":
    markTaskStatus(args[1], "done");
    break;
  case "list":
    listTasks(args[1]);
    break;
  default:
    console.log("Command not available!");
    break;
}
