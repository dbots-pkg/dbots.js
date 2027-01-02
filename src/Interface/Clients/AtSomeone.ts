import { AnyObject } from '../../Utils/Util'
import { ClientFiller } from '../ClientFiller'

/**
 * Represents the client filler for @someone clients.
 * @private
 */
export default class AtSomeone extends ClientFiller {
  /**
   * <warn>This client does not provide member counts for every server.</warn>
   * @private
   */
  get userCount(): undefined {
    return undefined
  }

  /** Asks Discord for the total, since the client does not cache servers by default. */
  get serverCount(): Promise<number | undefined> | undefined {
    return this.client
      .fetchApplication?.()
      .then((application: AnyObject) => application.guildCount)
  }

  /**
   * <warn>This client does not provide a count of its voice connections.</warn>
   * @private
   */
  get voiceConnections(): undefined {
    return undefined
  }

  get clientID(): string | undefined {
    return this.client.user?.id
  }

  /**
   * <warn>The server count already covers every shard.</warn>
   * @private
   */
  get shard(): undefined {
    return undefined
  }
}
