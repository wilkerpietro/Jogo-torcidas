#!/usr/bin/env node
/* TODO CLUBE DO JOGO TEM ESTÁDIO COM FICHA? (29/12/2026)      node ferramentas/estadios/conferir_clubes.mjs
   O jogo acha o estádio pela lista `clubes` das cenas (dados/estadios_cenas.js). Clube que não está em nenhuma cai na cena antiga, vista de cima. Os de fora do Brasil ficam em clubes_de_fora.mjs, pela
   capacidade: até 15 mil, 10; até 32 mil, ou sem capacidade, 20; acima, 40. Este script diz quem falta e quem está no tamanho errado. Lê os times de cenario3d/js/jogo.js, sem abrir o navegador. */
import fs from 'fs'; import vm from 'vm'; import path from 'path'; import { fileURLToPath } from 'url'; import { CLUBES_DE_FORA } from './clubes_de_fora.mjs';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(R, 'cenario3d/dados/estadios_cenas.js'), 'utf8'), ctx);
const com = new Set(Object.values(ctx.window.__ESTADIOS).flatMap(e => e.clubes || [])), times = [];
for (const l of fs.readFileSync(path.join(R, 'cenario3d/js/jogo.js'), 'utf8').split('\n')) if (/^\s*\{"id": ?"[^"]+", ?"nome"/.test(l) && /"divisao"/.test(l)) try { times.push(JSON.parse(l.trim().replace(/,$/, ''))); } catch (e) { }
const de = {}; for (const [k, l] of Object.entries(CLUBES_DE_FORA)) for (const c of l) de[c] = +k; const faixa = n => !n ? 20 : n <= 15000 ? 10 : n <= 32000 ? 20 : 40;
const faltam = times.filter(t => !com.has(t.id)), errados = times.filter(t => de[t.id] && de[t.id] !== faixa(t.capacidade)), sobram = Object.keys(de).filter(c => times.length && !times.some(t => t.id === c));
for (const t of faltam) console.log('sem estádio: ' + t.id + ' (' + (t.pais || 'Brasil') + ', ' + t.capacidade + ') → ' + faixa(t.capacidade)); for (const t of errados) console.log('tamanho errado: ' + t.id + ' está no ' + de[t.id] + ', devia ser ' + faixa(t.capacidade)); for (const c of sobram) console.log('não existe mais: ' + c);
console.log(`${times.length} clubes lidos, ${times.length - faltam.length} com estádio`); process.exit(!times.length || faltam.length || errados.length || sobram.length ? 1 : 0);
