import asyncio
import websockets

async def main():
    async with websockets.connect('ws://localhost:8000/ws') as w:
        await w.send(b'test')
        res = await w.recv()
        print('sent and received:', res)

asyncio.run(main())
