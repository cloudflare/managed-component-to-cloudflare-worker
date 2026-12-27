const assert = require('node:assert/strict')
const test = require('node:test')
require('ts-node/register/transpile-only')
const { handleRequest } = require('../src/handler')

const automated = 'custom-mc-event'

for (const [listeners, expected] of [
  [['event'], ['event']],
  [['pageview'], []],
  [['event', automated], [automated]],
  [[automated, 'event'], [automated]],
]) {
  test(`Automated Events with listeners: ${listeners.join(', ')}`, async () => {
    const calls = []
    const register = manager => {
      for (const type of listeners) {
        manager.addEventListener(type, () => calls.push(type))
      }
    }
    const post = async (path, body = {}) => {
      const request = new Request(`https://example.com/${path}`, {
        method: 'POST',
        body: JSON.stringify(body),
      })
      const response = await handleRequest(request, {}, {}, register)
      return response.json()
    }

    const { events } = await post('init')
    assert.equal(events.includes(automated), expected.length > 0)

    await post('event', {
      eventType: automated,
      event: { type: automated, name: 'signup', payload: {} },
      clientData: { url: 'https://example.com/', cookies: {} },
    })
    assert.deepEqual(calls, expected)
  })
}
