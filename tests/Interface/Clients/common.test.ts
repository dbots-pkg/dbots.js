import fs from 'fs'
import path from 'path'
import { ClientFiller } from '../../../src/Interface/ClientFiller'
import { Collection } from '@discordjs/collection'

const clientsDir = path.join(__dirname, '../../../src/Interface/Clients')

const fakeClients = {
  AtSomeone: [
    {
      fetchApplication: async () => ({ guildCount: 123 }),
      user: { id: 'abc' }
    }
  ],
  Discordie: [
    {
      Guilds: {
        size: 123,
        toArray: () => [1, 2, 3].map((n) => ({ member_count: n }))
      },
      VoiceConnections: [1, 2, 3],
      User: { id: 'abc' },
      options: {
        shardId: 'abc',
        shardCount: 123
      }
    }
  ],
  DiscordIO: [
    {
      servers: [1, 2, 3].map((n) => ({ member_count: n })),
      _vChannels: [1, 2, 3],
      id: 'abc',
      _shard: ['abc', 123]
    }
  ],
  DiscordJS: [
    {
      // v11
      guilds: new Collection([1, 2, 3].map((n) => [n, { memberCount: n }])),
      broadcasts: { size: 123 },
      user: { id: 'abc' },
      shard: {
        id: 'abc',
        count: 123
      }
    },
    {
      // v12
      guilds: {
        constructor: { name: 'GuildManager' },
        cache: new Collection([1, 2, 3].map((n) => [n, { memberCount: n }]))
      },
      voice: { broadcasts: [1, 2, 3] },
      user: { id: 'abc' },
      shard: {
        ids: [123],
        count: 123
      }
    },
    {
      // v12, unsupported sharding
      testAsEmpty: true,
      shard: {
        ids: [1, 2, 3],
        count: 123
      }
    }
  ],
  Eris: [
    {
      guilds: new Collection([1, 2, 3].map((n) => [n, { memberCount: n }])),
      voiceConnections: {
        constructor: { name: 'VoiceConnectionManager' },
        size: 123
      },
      user: { id: 'abc' }
    }
  ],
  Paracord: [
    {
      guilds: {
        values: [1, 2, 3].map((n) => [n, { member_count: n }]),
        size: 123
      },
      user: { id: 'abc' }
    }
  ]
}
const noUserFillers: (keyof typeof fakeClients)[] = ['AtSomeone']
const noVoiceFillers: (keyof typeof fakeClients)[] = ['AtSomeone', 'Paracord']
const noShardFillers: (keyof typeof fakeClients)[] = [
  'AtSomeone',
  'Eris',
  'Paracord'
]

fs.readdirSync(clientsDir).forEach((file) => {
  const fileName = path.parse(file).name as keyof typeof fakeClients

  describe(`${fileName} module`, () => {
    const Client = require(path.join(clientsDir, file))
      .default as typeof ClientFiller

    describe(`${fileName} class`, () => {
      const emptyClient = new Client({})

      const testClient = (c: ClientFiller, name: string, empty = false) => {
        const eType = empty ? 'undefined' : undefined

        describe(name, () => {
          describe('count getters', () => {
            if (!noUserFillers.includes(fileName))
              test(`userCount should be ${eType ?? 'a number'}`, () => {
                expect(typeof c.userCount).toBe(eType ?? 'number')
              })
            else
              test(`userCount should always be undefined`, () => {
                expect(typeof c.userCount).toBe('undefined')
              })

            test(`serverCount should be ${eType ?? 'a number'}`, async () => {
              expect(typeof (await c.serverCount)).toBe(eType ?? 'number')
            })

            if (!noVoiceFillers.includes(fileName))
              test(`voiceConnections should be ${eType ?? 'a number'}`, () => {
                expect(typeof c.voiceConnections).toBe(eType ?? 'number')
              })
            else
              test(`voiceConnections should always be undefined`, () => {
                expect(typeof c.voiceConnections).toBe('undefined')
              })
          })

          describe('clientID getter', () => {
            it(`should be ${eType ?? 'a string'}`, () => {
              expect(typeof c.clientID).toBe(eType ?? 'string')
            })
          })

          describe('shard getter', () => {
            if (!noShardFillers.includes(fileName))
              it('should be an object', () => {
                expect(typeof c.shard).toBe(eType ?? 'object')
              })
            else
              it('should always be undefined', () => {
                expect(typeof c.shard).toBe('undefined')
              })
          })
        })
      }

      testClient(emptyClient, 'empty client', true)
      fakeClients[fileName]?.forEach((client: any, index: number) =>
        testClient(
          new Client(client),
          `fake client [${index}]`,
          client.testAsEmpty
        )
      )
    })
  })
})
