import { stopStand } from './stand'

export default function globalTeardown() {
	if (!process.env.E2E_KEEP) stopStand()
}
