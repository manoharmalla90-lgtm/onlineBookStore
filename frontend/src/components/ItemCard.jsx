import React from 'react'
import { Link } from 'react-router-dom'

export default function ItemCard({ item }){
  return (
    <div className='card'>
      <Link to={`/item/${item._id}`} style={{textDecoration:'none',color:'inherit'}}>
        <img src={item.image ? `http://localhost:5000${item.image}` : 'https://via.placeholder.com/200'} alt='' style={{width:'100%',height:180,objectFit:'cover'}}/>
        <h3>{item.title}</h3>
        <p>₹ {item.price} {item.currency}</p>
        <p>Condition: {item.condition}</p>
        <p>Seller: {item.seller?.name}</p>
      </Link>
    </div>
  )
}
