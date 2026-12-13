import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const books=JSON.parse(await readFile(new URL('../public/content/ce341-books.json',import.meta.url),'utf8'));assert.equal(books.length,13);let bytes=0;for(const book of books){const data=await readFile(new URL('../public/content/lectures/'+book.id+'.pdf',import.meta.url));assert.equal(data.subarray(0,5).toString(),'%PDF-',book.id);assert.equal(createHash('sha256').update(data).digest('hex'),book.sourceHash,book.id);assert.ok(data.length<25*1024*1024);bytes+=data.length;}console.log(`13 original lecture PDFs verified against existing SHA-256 source identities (${bytes} bytes).`);
