"""CONTROLLED EXAMPLE, not application code: the same lookup with and without SQL injection."""

import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE tickets (id INTEGER, title TEXT, owner TEXT)")
db.executemany(
    "INSERT INTO tickets VALUES (?, ?, ?)", [(1, "Asha's laptop", "asha"), (2, "Ben's VPN", "ben")]
)
attack = "asha' OR '1'='1"

unsafe = db.execute(f"SELECT title FROM tickets WHERE owner = '{attack}'").fetchall()
safe = db.execute("SELECT title FROM tickets WHERE owner = ?", (attack,)).fetchall()
print("unsafe f-string query:", unsafe)
print("bound parameter query:", safe)
