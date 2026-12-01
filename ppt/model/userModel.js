const fs = require("fs").promises;
const path = require("path");
const filePath = path.join(__dirname, "../data/users.json");

const readUsers = async () => {
  try {
    const data = await fs.readFile(filePath, "utf-8");
    return data.trim() ? JSON.parse(data) : [];
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err; // Forward unexpected file errors to global handler
  }
};

const writeUsers = async (users) => {
  await fs.writeFile(filePath, JSON.stringify(users, null, 2));
};

const getAll = async () => await readUsers();

const getById = async (uid) => {
  const users = await readUsers();
  return users.find((u) => u.id === Number(uid)) || null;
};

const createUser = async (userData) => {
  const users = await readUsers();
  const maxId = users.reduce((max, u) => (u.id > max ? u.id : max), 0);
  const newUser = { id: maxId + 1, ...userData };
  users.push(newUser);
  await writeUsers(users);
  return newUser;
};

const updateUser = async (uid, userData) => {
  const users = await readUsers();
  const index = users.findIndex((u) => u.id === Number(uid));
  if (index === -1) return null;

  users[index] = { ...users[index], ...userData, id: Number(uid) };
  await writeUsers(users);
  return users[index];
};

const deleteUser = async (uid) => {
  const users = await readUsers();
  const index = users.findIndex((u) => u.id === Number(uid));
  if (index === -1) return null;

  const [deleted] = users.splice(index, 1);
  await writeUsers(users);
  return deleted;
};

module.exports = { getAll, getById, createUser, updateUser, deleteUser };
