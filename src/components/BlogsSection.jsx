import React from 'react';
import { BLOGS } from '../data/siteData';
import { Icon } from './ui';

const Item = ({ post }) => <a href={post.href}><img src={post.image} alt="" loading="lazy" /><div><time>{post.date}</time><h3>{post.title}</h3><span className="more">Read Article <Icon name="arrow" size={16} /></span></div></a>;
/** The articles, without the section around them. */
export function Articles() {
  const [first, ...rest] = BLOGS;
  return <div className="news-grid"><div className="news-lead"><Item post={first} /></div><div className="news-rest">{rest.map((p) => <Item key={p.title} post={p} />)}</div></div>;
}

export default function BlogsSection() {
  return <section id="blogs" className="news"><div className="wrap"><h2>Engineering Insights &amp; Case Studies</h2><Articles /></div></section>;
}
