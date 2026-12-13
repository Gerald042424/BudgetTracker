"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Transaction = {
  id: string;
  title: string;
  category: string;
  amount: number;
  type: "income" | "expense";
  date: string;
};

const starterTransactions: Transaction[] = [
  { id: "1", title: "Monthly allowance", category: "Income", amount: 12000, type: "income", date: "Dec 01" },
  { id: "2", title: "Grocery run", category: "Food", amount: 1850, type: "expense", date: "Dec 12" },
  { id: "3", title: "Spotify Premium", category: "Subscriptions", amount: 149, type: "expense", date: "Dec 11" },
  { id: "4", title: "Jeepney & MRT", category: "Transport", amount: 540, type: "expense", date: "Dec 10" },
  { id: "5", title: "Freelance poster", category: "Income", amount: 2500, type: "income", date: "Dec 08" },
];

const categories = ["Food", "Transport", "Bills", "Shopping", "Subscriptions", "Health", "Other"];
const pesos = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", maximumFractionDigits: 0 });

function Icon({ name }: { name: "wallet" | "plus" | "arrow" | "dots" | "trash" | "receipt" }) {
  const paths = {
    wallet: <><path d="M3 7.5h15.5A2.5 2.5 0 0 1 21 10v7a2.5 2.5 0 0 1-2.5 2.5h-14A2.5 2.5 0 0 1 2 17V6a2 2 0 0 1 2-2h13"/><path d="M16 13.5h.01"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    arrow: <path d="m7 10 5 5 5-5"/>,
    dots: <path d="M5 12h.01M12 12h.01M19 12h.01"/>,
    trash: <><path d="M4 7h16M10 11v5M14 11v5M6 7l1 13h10l1-13M9 7V4h6v3"/></>,
    receipt: <><path d="M7 3h10v18l-2.5-1.5L12 21l-2.5-1.5L7 21V3Z"/><path d="M10 8h4M10 12h4M10 16h2"/></>,
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>;
}

export default function Home() {
  const [transactions, setTransactions] = useState<Transaction[]>(starterTransactions);
  const [budget, setBudget] = useState(5000);
  const [formOpen, setFormOpen] = useState(false);
  const [type, setType] = useState<"income" | "expense">("expense");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const saved = window.localStorage.getItem("pondo-transactions");
    const savedBudget = window.localStorage.getItem("pondo-budget");
    if (saved) setTransactions(JSON.parse(saved));
    if (savedBudget) setBudget(Number(savedBudget));
  }, []);

  useEffect(() => { window.localStorage.setItem("pondo-transactions", JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { window.localStorage.setItem("pondo-budget", String(budget)); }, [budget]);

  const totals = useMemo(() => transactions.reduce((acc, item) => {
    acc[item.type] += item.amount;
    return acc;
  }, { income: 0, expense: 0 }), [transactions]);
  const balance = totals.income - totals.expense;
  const spentRatio = Math.min((totals.expense / budget) * 100, 100);
  const breakdown = useMemo(() => categories.map(category => ({
    category,
    amount: transactions.filter(t => t.type === "expense" && t.category === category).reduce((sum, t) => sum + t.amount, 0),
  })).filter(item => item.amount > 0).sort((a, b) => b.amount - a.amount), [transactions]);

  function addTransaction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const amount = Number(data.get("amount"));
    const title = String(data.get("title") || "Untitled").trim();
    if (!amount || amount < 1 || !title) return;
    const item: Transaction = { id: crypto.randomUUID(), title, amount, type, category: type === "income" ? "Income" : String(data.get("category")), date: "Today" };
    setTransactions(current => [item, ...current]);
    event.currentTarget.reset();
    setFormOpen(false);
    setNotice(`${type === "income" ? "Income" : "Expense"} saved`);
    window.setTimeout(() => setNotice(""), 2600);
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Pondo home"><span className="brand-mark"><Icon name="wallet" /></span><span>Pondo</span></a>
        <nav aria-label="Main navigation"><a className="active" href="#overview">Overview</a><a href="#activity">Activity</a><a href="#plan">Plan</a></nav>
        <button className="avatar" aria-label="Account menu">GN</button>
      </header>

      <section id="overview" className="intro">
        <div><p className="date">Saturday, 13 December</p><h1>Good morning, Gerald.</h1><p className="subcopy">Here&apos;s a clear view of your money this month.</p></div>
        <button className="primary" onClick={() => setFormOpen(true)}><Icon name="plus" /> Add transaction</button>
      </section>

      <section className="balance-grid" aria-label="Budget summary">
        <article className="balance-card">
          <div className="card-top"><span>Available balance</span><button aria-label="Balance menu"><Icon name="dots" /></button></div>
          <strong>{pesos.format(balance)}</strong>
          <p><span className="up">↑ 18%</span> from last month</p>
          <div className="ledger-lines"><i></i><i></i><i></i><i></i><i></i></div>
        </article>
        <article className="stat-card"><span className="stat-symbol income-symbol">↓</span><div><p>Money in</p><strong>{pesos.format(totals.income)}</strong><small>2 sources this month</small></div></article>
        <article className="stat-card"><span className="stat-symbol expense-symbol">↑</span><div><p>Money out</p><strong>{pesos.format(totals.expense)}</strong><small>{transactions.filter(t => t.type === "expense").length} purchases this month</small></div></article>
      </section>

      <section className="content-grid">
        <article id="plan" className="panel budget-panel">
          <div className="panel-head"><div><p className="eyebrow">Your plan</p><h2>Monthly spending</h2></div><button className="text-button" onClick={() => { const value = prompt("Set monthly spending limit (PHP):", String(budget)); if (value && Number(value) > 0) setBudget(Number(value)); }}>Edit budget</button></div>
          <div className="budget-number"><strong>{pesos.format(totals.expense)}</strong><span>of {pesos.format(budget)}</span></div>
          <div className="progress" aria-label={`${Math.round(spentRatio)} percent of monthly budget used`}><span style={{ width: `${spentRatio}%` }}></span></div>
          <p className="budget-note">{totals.expense > budget ? `${pesos.format(totals.expense - budget)} over your budget` : `${pesos.format(budget - totals.expense)} left to spend`}</p>
          <div className="budget-scale"><span>0</span><span>{pesos.format(budget)}</span></div>
        </article>

        <article className="panel categories-panel">
          <div className="panel-head"><div><p className="eyebrow">Where it went</p><h2>Spending by category</h2></div><button aria-label="More category options" className="icon-button"><Icon name="dots" /></button></div>
          <div className="category-list">
            {breakdown.length ? breakdown.map((item, index) => <div className="category" key={item.category}><div className={`category-dot dot-${index}`} /><div className="category-info"><div><span>{item.category}</span><strong>{pesos.format(item.amount)}</strong></div><div className="category-track"><i style={{ width: `${(item.amount / Math.max(...breakdown.map(x => x.amount))) * 100}%` }} /></div></div></div>) : <p className="empty">No expense entries yet. Add your first one.</p>}
          </div>
        </article>
      </section>

      <section id="activity" className="panel activity-panel">
        <div className="panel-head"><div><p className="eyebrow">Recent activity</p><h2>Transactions</h2></div><button className="text-button">View all</button></div>
        <div className="transactions">
          {transactions.map(item => <div className="transaction" key={item.id}>
            <span className={`transaction-icon ${item.type}`}><Icon name={item.type === "income" ? "wallet" : "receipt"} /></span>
            <div className="transaction-info"><strong>{item.title}</strong><span>{item.category} · {item.date}</span></div>
            <b className={item.type}>{item.type === "income" ? "+" : "−"}{pesos.format(item.amount)}</b>
            <button className="delete" onClick={() => setTransactions(current => current.filter(t => t.id !== item.id))} aria-label={`Delete ${item.title}`}><Icon name="trash" /></button>
          </div>)}
        </div>
      </section>

      {formOpen && <div className="modal-backdrop" role="presentation" onMouseDown={() => setFormOpen(false)}><form className="transaction-form" onSubmit={addTransaction} onMouseDown={event => event.stopPropagation()}><div className="form-head"><div><p className="eyebrow">New entry</p><h2>Add a transaction</h2></div><button type="button" className="close" onClick={() => setFormOpen(false)}>×</button></div><div className="toggle"><button type="button" className={type === "expense" ? "selected expense-tab" : ""} onClick={() => setType("expense")}>Expense</button><button type="button" className={type === "income" ? "selected income-tab" : ""} onClick={() => setType("income")}>Income</button></div><label>Description<input name="title" required placeholder="e.g. Lunch with friends" autoFocus /></label><label>Amount (PHP)<input name="amount" type="number" min="1" required placeholder="0" /></label>{type === "expense" && <label>Category<select name="category">{categories.map(category => <option key={category}>{category}</option>)}</select></label>}<button className="primary form-submit" type="submit">Save {type}</button></form></div>}
      {notice && <div className="toast">{notice}</div>}
    </main>
  );
}
