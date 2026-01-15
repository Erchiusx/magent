import { resolve } from "path";

let { openai: secrets } = await import(
    new URL(
        resolve(
            process.cwd(),
            typeof process.env.agent_secrets_path === "string"
                ? process.env.agent_secrets_path
                : `${ process.env.HOME }/.agent/agent.secrets.mjs`,
        ),
        "file://",
    ).pathname
);

import OpenAI from "openai";
const client = new OpenAI( {
    apiKey: secrets,
} );

function askwith( prompt ){
    return console.log( prompt );
    let completion = client.chat.completions
        .create( {
            model   : "gpt-5-nano",
            messages: [ { role: "user", content: prompt } ],
        } )
        .then( ( res ) => res.choices[0].message );
    return completion;
}

function invokeAddon( last ){
    return async function ( components, interpolations ){
        console.log( components, interpolations, last );
        const comps = [ ...components ];
        comps[0]    = [ ...comps[0] ];
        const addon = comps[0].splice(
            0,
            components[0].search( /\n/ ),
        );
        if ( addon.length === 0 )
            return ask( components, interpolations, last, true );
        const addonName             = addon.join( "" ).trim();
        const { default: addonMod } = await import(
            new URL(
                resolve(
                    `${ process.env.HOME }/.agent/addons/`,
                    `${ addonName }.mjs`,
                ),
                "file://",
            ).pathname
        );
        return await addonMod( comps, interpolations, last, ask );
    };
}

export default function ask(
    components,
    interpolations,
    last = "",
    fenced = false,
){
    if ( null == components ) return askwith( last.slice( 1 ) );
    if ( components.length === 0 )
        if ( !fenced ) return invokeAddon( last );
        else
            return function ( comps, interps ){
                return ask( comps, interps, last );
            };
    last += `\`${ components[0] }`;
    for ( let i = 1; i < components.length; i++ ){
        last += interpolations[i - 1].toString();
        last += components[i];
    }
    return function ( comps, interps ){
        return ask( comps, interps, last );
    };
}

