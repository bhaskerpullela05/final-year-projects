import { useEffect, useState } from 'react';
import API from '../../services/api';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit, FiTrash2 } from 'react-icons/fi';

const emptyForm = { title:'', author_id:'', category_id:'', description:'', price:'', original_price:'', stock:'', pages:'', publisher:'', published_year:'', language:'English', isbn:'', is_featured:false, is_bestseller:false };

export default function AdminBooks() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);

  const fetchAll = async () => {
    const [booksRes, catsRes] = await Promise.all([API.get('/books'), API.get('/books/categories')]);
    setBooks(booksRes.data);
    setCategories(catsRes.data);
  };
  useEffect(() => { fetchAll(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) { await API.put(`/books/${editId}`, form); toast.success('Book updated!'); }
      else { await API.post('/books', form); toast.success('Book added!'); }
      setShowForm(false); setForm(emptyForm); setEditId(null); fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this book?')) return;
    await API.delete(`/books/${id}`);
    toast.success('Book deleted'); fetchAll();
  };

  const startEdit = (book) => { setForm({ ...book, is_featured: !!book.is_featured, is_bestseller: !!book.is_bestseller }); setEditId(book.id); setShowForm(true); };

  return (
    <div style={{maxWidth:'1280px', margin:'0 auto', padding:'32px 24px'}}>
      <div className="flex-between mb-4">
        <h1 style={{fontSize:'30px', fontWeight:'900'}}>Manage Books</h1>
        <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setForm(emptyForm); setEditId(null); }}><FiPlus /> Add Book</button>
      </div>
      {showForm && (
        <div className="card" style={{marginBottom:'24px'}}>
          <h2 style={{fontWeight:'800', marginBottom:'20px'}}>{editId ? 'Edit Book' : 'Add New Book'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="grid-3" style={{gap:'16px', marginBottom:'16px'}}>
              {[['title','Title','text'],['price','Price (₹)','number'],['original_price','Original Price (₹)','number'],['stock','Stock','number'],['pages','Pages','number'],['publisher','Publisher','text'],['published_year','Year','number'],['isbn','ISBN','text'],['language','Language','text']].map(([key, label, type]) => (
                <div key={key}>
                  <label>{label}</label>
                  <input className="input" type={type} placeholder={label} value={form[key]} onChange={e => setForm({...form, [key]: e.target.value})} />
                </div>
              ))}
            </div>
            <div className="grid-2" style={{gap:'16px', marginBottom:'16px'}}>
              <div>
                <label>Category</label>
                <select className="input" value={form.category_id} onChange={e => setForm({...form, category_id: e.target.value})}>
                  <option value="">Select Category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label>Description</label>
                <textarea className="input" rows={2} value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
              </div>
            </div>
            <div style={{display:'flex', gap:'20px', marginBottom:'16px'}}>
              <label style={{display:'flex', alignItems:'center', gap:'8px', cursor:'pointer'}}>
                <input type="checkbox" checked={form.is_featured} onChange={e => setForm({...form, is_featured: e.target.checked})} style={{accentColor:'var(--primary)'}} /> Featured
              </label>
              <label style={{display:'flex', alignItems:'center', gap:'8px', cursor:'pointer'}}>
                <input type="checkbox" checked={form.is_bestseller} onChange={e => setForm({...form, is_bestseller: e.target.checked})} style={{accentColor:'var(--primary)'}} /> Bestseller
              </label>
            </div>
            <div style={{display:'flex', gap:'12px'}}>
              <button className="btn btn-primary" type="submit">{editId ? 'Update' : 'Add'} Book</button>
              <button type="button" className="btn btn-outline" onClick={() => { setShowForm(false); setEditId(null); }}>Cancel</button>
            </div>
          </form>
        </div>
      )}
      <div className="card">
        <table style={{width:'100%', borderCollapse:'collapse'}}>
          <thead>
            <tr style={{borderBottom:'1px solid var(--border)'}}>
              {['Title','Category','Price','Stock','Featured','Actions'].map(h => <th key={h} style={{textAlign:'left', padding:'10px', fontSize:'13px', color:'var(--text-muted)'}}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {books.map(book => (
              <tr key={book.id} style={{borderBottom:'1px solid var(--border)'}}>
                <td style={{padding:'12px', fontWeight:'600'}}>{book.title}</td>
                <td style={{padding:'12px', color:'var(--text-muted)', fontSize:'13px'}}>{book.category_name}</td>
                <td style={{padding:'12px', color:'var(--primary)', fontWeight:'700'}}>₹{book.price}</td>
                <td style={{padding:'12px'}}><span className={`badge ${book.stock > 0 ? 'badge-success' : 'badge-danger'}`}>{book.stock}</span></td>
                <td style={{padding:'12px'}}>{book.is_featured ? '✅' : '—'}</td>
                <td style={{padding:'12px', display:'flex', gap:'8px'}}>
                  <button className="btn btn-outline btn-sm" onClick={() => startEdit(book)}><FiEdit /></button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(book.id)}><FiTrash2 /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
