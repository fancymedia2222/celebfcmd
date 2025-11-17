import type { NextRequest } from 'next/server'
import { getRequestContext } from '@cloudflare/next-on-pages'
import { customAlphabet } from 'nanoid';

const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const nanoid = customAlphabet(alphabet, 8);

export const config = {
    runtime: 'edge',
}

export default async function handler(req: NextRequest) {

    // In the edge runtime you can use Bindings that are available in your application
    // (for more details see:
    //    - https://developers.cloudflare.com/pages/framework-guides/deploy-a-nextjs-site/#use-bindings-in-your-nextjs-application
    //    - https://developers.cloudflare.com/pages/functions/bindings/
    // )
    //
    // KV Example:
    // const myKv = getRequestContext().env.MY_KV_NAMESPACE
    // await myKv.put('suffix', ' from a KV store!')
    // const suffix = await myKv.get('suffix')
    // responseText += suffix

    let context = getRequestContext();
    

    const kv = context.env.KV;
    let payload = await req.json();
    let dest = payload['dest'];

    try {
        let url = new URL(dest);
        let slug = get_last_path_component(dest) //nanoid();

        await kv.put(slug, dest);
        
        return new Response(JSON.stringify({ok: true, slug}))
    } catch (error) {
        return new Response(JSON.stringify({ ok: false, message: error.message }));
    }

}


function get_last_path_component(pathname) {
    const regex = /\/([^/]+)\/?$/;
    const match = pathname.match(regex);

    if (match) {
        return match[1];
    } else {
        return null; // Return null if no match is found
    }
}
