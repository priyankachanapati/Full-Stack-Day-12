"""Synthetic data only. Refuses to write into a database that already has users."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from ticket_api.database import SessionLocal
from ticket_api.models import Comment, Ticket, User

USERS = [("Asha Example", "asha"), ("Ben Example", "ben"), ("Chen Example", "chen")]
TICKETS = [
    ("Laptop does not start", "The power light blinks twice.", "open", "high", 1),
    ("VPN disconnects often", "Drops every ten minutes on Wi-Fi.", "in_progress", "high", 2),
    ("Request a second monitor", "For the desk near the window.", "open", "low", 3),
    ("Email signature is wrong", "Shows the old job title.", "resolved", "low", 1),
    ("Cannot open shared drive", "Access denied since this morning.", "open", "medium", 2),
    ("Printer jams on floor 2", "Every third page.", "closed", "medium", 3),
    ("Reset calendar sync", "Phone calendar stopped updating.", "in_progress", "medium", 1),
    ("Keyboard keys stick", "Space and Enter stick.", "open", "low", 2),
]


def seed(db: Session) -> bool:
    if db.scalar(select(User.id).limit(1)):
        return False
    users = [User(name=n, email=f"{e}@example.com") for n, e in USERS]
    db.add_all(users)
    db.flush()
    tickets = [
        Ticket(title=t, description=d, status=s, priority=p, requester_id=users[r - 1].id)
        for t, d, s, p, r in TICKETS
    ]
    db.add_all(tickets)
    db.flush()
    notes = [(1, 1, "Checked the client version."), (1, 2, "Also at home."), (3, 1, "Fixed.")]
    db.add_all(
        Comment(ticket_id=tickets[t].id, author_id=users[a - 1].id, body=b) for t, a, b in notes
    )
    db.commit()
    return True


if __name__ == "__main__":
    with SessionLocal() as session:
        print("Seeded." if seed(session) else "Database already has users; nothing changed.")
