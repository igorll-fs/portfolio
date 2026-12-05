import assert from 'node:assert/strict'
import test from 'node:test'
import { getChatReply } from '../src/chat/replies.js'

const cases = [
  ['Oi! Preciso de um site', 'pt', /landing page/i],
  ['Quero automatizar uma tarefa', 'pt', /planilhas/i],
  ['Quero automatizar o atendimento no WhatsApp', 'pt', /chatbot/i],
  ['Preciso de um dashboard', 'pt', /indicadores/i],
  ['Preciso de um SaaS', 'pt', /assinaturas/i],
  ['Como funciona um aplicativo?', 'pt', /tela inicial/i],
  ['Como funciona um chatbot no site?', 'pt', /chatbot/i],
  ['Quem é o Igor?', 'pt', /desenvolvedor/i],
  ['Como funciona o BarberBLinders?', 'pt', /barbearias/i],
  ['What does TradingBot do?', 'en', /trading platform/i],
  ['Could you build a website?', 'en', /landing page/i],
  ['How long does a website take?', 'en', /timeline/i],
  ['O que faz PostgreSQL?', 'pt', /banco de dados/i],
  ['How do you use React?', 'en', /interactive interfaces/i],
]

for (const [input, lang, text] of cases) {
  test(`${lang}: ${input}`, () => assert.match(getChatReply(input, lang).text, text))
}

test('quote offers contact and does not publish a price', () => {
  const reply = getChatReply('Qual o preço de um site?', 'pt')
  assert.match(reply.text, /orçamento/i)
  assert.doesNotMatch(reply.text, /\d|[$€£]/)
  assert.equal(reply.offerContact, true)
})

test('contact shortcut offers contact buttons', () => {
  assert.equal(getChatReply('Talk to Igor', 'en').offerContact, true)
})

test('project shortcut links to portfolio projects', () => {
  assert.deepEqual(getChatReply('Ver projetos', 'pt').link, { href: '#projetos', label: 'Ver projetos' })
})

test('unrecognized topic offers menu and contact instead of making up an answer', () => {
  for (const [input, lang] of [['Qual é a capital da Islândia?', 'pt'], ['What is the capital of Iceland?', 'en']]) {
    const reply = getChatReply(input, lang)
    assert.equal(reply.showMenu, true)
    assert.equal(reply.offerContact, true)
  }
})

test('matchers do not confuse unrelated words with service names', () => {
  assert.equal(getChatReply('Essa rocha é um meteorito?', 'pt').showMenu, true)
  assert.equal(getChatReply('I want to see an appaloosa', 'en').showMenu, true)
})
