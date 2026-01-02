import React, { useState, useContext } from 'react';
import { GlobalProvider, GlobalContext } from './context/GlobalState';
import { PieChart, Pie, Cell, Tooltip, LineChart, Line, XAxis, YAxis, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Trash2, TrendingUp, TrendingDown, PlusCircle } from 'lucide-react';
import './App.css'; // فایل استایل رو اینجا ایمپورت میکنیم

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A855F7', '#EC4899'];

const Dashboard = () => {
  const { transactions, addTransaction, deleteTransaction } = useContext(GlobalContext);
  
  const [text, setText] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('غذا');
  const [type, setType] = useState('expense');

  const amounts = transactions.map(t => t.amount);
  const income = amounts.filter(item => item > 0).reduce((acc, item) => acc + item, 0);
  const expense = (amounts.filter(item => item < 0).reduce((acc, item) => acc + item, 0) * -1);

  const expenseTransactions = transactions.filter(t => t.type === 'expense');
  const pieData = Object.values(expenseTransactions.reduce((acc, curr) => {
    if (!acc[curr.category]) acc[curr.category] = { name: curr.category, value: 0 };
    acc[curr.category].value += Math.abs(curr.amount);
    return acc;
  }, {}));

  const lineData = [...transactions].reverse().map(t => ({
    name: t.date,
    amount: t.amount
  }));

  const onSubmit = e => {
    e.preventDefault();
    const newTransaction = {
      id: Math.floor(Math.random() * 100000000),
      text,
      amount: type === 'expense' ? -Math.abs(+amount) : Math.abs(+amount),
      category,
      type,
      date: new Date().toLocaleDateString('fa-IR')
    };
    addTransaction(newTransaction);
    setText('');
    setAmount('');
  };

  return (
    <div className="app-container">
      <header className="main-header">
        <h1>مدیریت هزینه‌ها (Expense Tracker)</h1>
        <div className="student-info">دانشجو: سید امیر محمد میرزاپور</div>
      </header>

      {/* کارت‌های وضعیت */}
      <div className="balance-cards">
        <div className="card balance">
          <h3>موجودی کل</h3>
          <p>{(income - expense).toLocaleString()} تومان</p>
        </div>
        <div className="card income">
          <div className="card-header">
            <TrendingUp size={20} /> <h3>درآمد</h3>
          </div>
          <p>+{Number(income).toLocaleString()}</p>
        </div>
        <div className="card expense">
          <div className="card-header">
            <TrendingDown size={20} /> <h3>هزینه</h3>
          </div>
          <p>-{Number(expense).toLocaleString()}</p>
        </div>
      </div>

      <div className="main-grid">
        {/* ستون راست: فرم و لیست */}
        <div className="section-right">
          <div className="card">
            <h3 className="section-title"><PlusCircle size={20} /> افزودن تراکنش جدید</h3>
            <form onSubmit={onSubmit} className="transaction-form">
              <div className="form-group">
                <label>عنوان</label>
                <input type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder="مثلا: خرید نان" required />
              </div>
              <div className="form-group">
                <label>مبلغ (تومان)</label>
                <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" required />
              </div>
              <div className="form-row">
                <div className="form-group">
                    <label>نوع</label>
                    <select value={type} onChange={(e) => setType(e.target.value)}>
                        <option value="expense">هزینه (-)</option>
                        <option value="income">درآمد (+)</option>
                    </select>
                </div>
                <div className="form-group">
                    <label>دسته‌بندی</label>
                    <select value={category} onChange={(e) => setCategory(e.target.value)}>
                        <option value="غذا">غذا</option>
                        <option value="حمل و نقل">حمل و نقل</option>
                        <option value="قبوض">قبوض</option>
                        <option value="تفریح">تفریح</option>
                        <option value="حقوق">حقوق</option>
                        <option value="سایر">سایر</option>
                    </select>
                </div>
              </div>
              <button className="btn-add">افزودن تراکنش</button>
            </form>
          </div>

          <div className="card list-container">
            <h3 className="section-title">تاریخچه</h3>
            <ul className="transaction-list">
              {transactions.map(transaction => (
                <li key={transaction.id} className={`list-item ${transaction.type}`}>
                  <div className="item-info">
                      <p className="item-text">{transaction.text}</p>
                      <span className="item-date">{transaction.date} | {transaction.category}</span>
                  </div>
                  <div className="item-actions">
                      <span className="item-amount">{Math.abs(transaction.amount).toLocaleString()}</span>
                      <button onClick={() => deleteTransaction(transaction.id)} className="btn-delete">
                          <Trash2 size={18} />
                      </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ستون چپ: نمودارها */}
        <div className="section-left">
          <div className="card">
              <h3 className="section-title">تحلیل هزینه‌ها</h3>
              <div className="chart-wrapper">
                  <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                          <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} fill="#8884d8" dataKey="value" label={({name}) => name}>
                              {pieData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                          </Pie>
                          <Tooltip contentStyle={{ backgroundColor: '#333', border: 'none', color: '#fff' }} />
                      </PieChart>
                  </ResponsiveContainer>
              </div>
          </div>

          <div className="card">
              <h3 className="section-title">روند تراکنش‌ها</h3>
              <div className="chart-wrapper">
                  <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={lineData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                          <XAxis dataKey="name" stroke="#aaa" />
                          <YAxis stroke="#aaa" />
                          <Tooltip contentStyle={{ backgroundColor: '#333', border: 'none', color: '#fff' }} />
                          <Line type="monotone" dataKey="amount" stroke="#8884d8" strokeWidth={3} />
                      </LineChart>
                  </ResponsiveContainer>
              </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <GlobalProvider>
      <Dashboard />
    </GlobalProvider>
  );
}