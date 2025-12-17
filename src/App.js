import { useState } from "react";

/* -------------------- DATA -------------------- */
const initialFriends = [
  {
    id: "2574a6d6-23f5-4aa9-91f2-e99ff6f51501",
    name: "Clark",
    image: "https://i.pravatar.cc/48?u=118836",
    balance: -7,
  },
  {
    id: "ae28ae25-585f-4ecb-93fc-26e796f36e6a",
    name: "Sarah",
    image: "https://i.pravatar.cc/48?u=933372",
    balance: 20,
  },
  {
    id: "9cd0d891-0f5c-476f-a832-8e23024754f7",
    name: "Anthony",
    image: "https://i.pravatar.cc/48?u=499476",
    balance: 0,
  },
];

/* -------------------- REUSABLE BUTTON -------------------- */
function Button({ children, onClick }) {
  return (
    <button className="button" onClick={onClick}>
      {children}
    </button>
  );
}

/* ==================== APP ==================== */
export default function App() {
  const [friends, setFriends] = useState(initialFriends);
  const [showAddFriend, setShowAddFriend] = useState(false);
  const [selectedFriend, setSelectedFriend] = useState(null);

  /* ---------- HANDLERS (ALL LIFTED HERE) ---------- */

  function handleToggleAddFriend() {
    setShowAddFriend((show) => !show);
    setSelectedFriend(null);
  }

  function handleAddFriend(name) {
    const id = crypto.randomUUID();
    const newFriend = {
      id,
      name,
      image: `https://i.pravatar.cc/48?u=${id}`,
      balance: 0,
    };

    setFriends((prev) => [...prev, newFriend]);
    setShowAddFriend(false);
  }

  function handleSelectFriend(friend) {
    setSelectedFriend((cur) => (cur?.id === friend.id ? null : friend));
    setShowAddFriend(false);
  }

  function handleSplitBill(bill, yourExpense, whoPays) {
    setFriends((prevFriends) =>
      prevFriends.map((friend) => {
        if (friend.id !== selectedFriend.id) return friend;

        const balanceChange =
          whoPays === "user" ? bill - yourExpense : -yourExpense;

        return {
          ...friend,
          balance: friend.balance + balanceChange,
        };
      })
    );

    setSelectedFriend(null);
  }

  /* -------------------- UI -------------------- */
  return (
    <div className="app">
      <div className="sidebar">
        <FriendsList
          friends={friends}
          selectedFriend={selectedFriend}
          onSelectFriend={handleSelectFriend}
        />

        {showAddFriend && <FormAddFriend onAddFriend={handleAddFriend} />}

        <Button onClick={handleToggleAddFriend}>
          {showAddFriend ? "Close" : "Add Friend"}
        </Button>
      </div>

      {selectedFriend && (
        <FormSplitBill
          selectedFriend={selectedFriend}
          onSplitBill={handleSplitBill}
        />
      )}
    </div>
  );
}

/* ==================== FRIENDS LIST ==================== */
function FriendsList({ friends, selectedFriend, onSelectFriend }) {
  return (
    <ul>
      {friends.map((friend) => (
        <Friend
          key={friend.id}
          friend={friend}
          isSelected={selectedFriend?.id === friend.id}
          onSelect={onSelectFriend}
        />
      ))}
    </ul>
  );
}

function Friend({ friend, isSelected, onSelect }) {
  return (
    <li className={isSelected ? "selected" : ""}>
      <img src={friend.image} alt={friend.name} />
      <h3>{friend.name}</h3>

      {friend.balance < 0 && (
        <p className="red">
          You owe {friend.name} €{Math.abs(friend.balance)}
        </p>
      )}

      {friend.balance > 0 && (
        <p className="green">
          {friend.name} owes you €{friend.balance}
        </p>
      )}

      {friend.balance === 0 && <p>You and {friend.name} are even</p>}

      <Button onClick={() => onSelect(friend)}>
        {isSelected ? "Close" : "Select"}
      </Button>
    </li>
  );
}

/* ==================== ADD FRIEND FORM ==================== */
function FormAddFriend({ onAddFriend }) {
  const [name, setName] = useState("");
  const [imageUrl, setImageUrl] = useState("https://i.pravatar.cc/48");

  function handleSubmit(e) {
    e.preventDefault();
    if (!name) return;

    onAddFriend(name, imageUrl);
    setName("");
    setImageUrl("https://i.pravatar.cc/48");
  }

  return (
    <form className="form-add-friend" onSubmit={handleSubmit}>
      <label>🧑‍🤝‍🧑 Friend name</label>
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <label>📸 Image URL</label>
      <input
        type="text"
        placeholder="https://..."
        value={imageUrl}
        onChange={(e) => setImageUrl(e.target.value)}
      />

      <Button>Add</Button>
    </form>
  );
}

/* ==================== SPLIT BILL FORM ==================== */
function FormSplitBill({ selectedFriend, onSplitBill }) {
  const [bill, setBill] = useState("");
  const [yourExpense, setYourExpense] = useState("");
  const [whoPays, setWhoPays] = useState("user");

  function handleSubmit(e) {
    e.preventDefault();
    if (!bill || !yourExpense) return;

    onSplitBill(Number(bill), Number(yourExpense), whoPays);
  }

  return (
    <form className="form-split-bill" onSubmit={handleSubmit}>
      <h2>Split a bill with {selectedFriend.name}</h2>

      <label>💰 Bill value</label>
      <input
        type="number"
        value={bill}
        onChange={(e) => setBill(Number(e.target.value))}
      />

      <label>🪙 Your expense</label>
      <input
        type="number"
        value={yourExpense}
        onChange={(e) =>
          setYourExpense(
            Number(e.target.value) > bill ? yourExpense : Number(e.target.value)
          )
        }
      />

      <label>🪙 {selectedFriend.name}'s expense</label>
      <input type="number" disabled value={bill - yourExpense} />

      <label>💵 Who's paying?</label>
      <select
        value={whoPays}
        onChange={(e) => setWhoPays(Number(e.target.value))}
      >
        <option value="user">You</option>
        <option value="friend">{selectedFriend.name}</option>
      </select>

      <Button>Split bill</Button>
    </form>
  );
}
