import { resolve } from "path";

let { openrouter: secrets } = await import(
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

function askwith( prompt ){
    return fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
            method : "POST",
            headers: {
                Authorization : `Bearer ${ secrets.default }`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify( {
                model   : "deepseek/deepseek-chat-v3-0324:free",
                messages: [
                    {
                        role   : "user",
                        content: prompt,
                    },
                ],
            } ),
        },
    )
        .then( ( res ) => res.json() )
        .then( ( data ) => ( console.log( data ), data ) )
        .then( ( { choices } ) => choices[0].message.content );
}

export default function ask(
    components,
    interpolations,
    last = "",
){
    if ( components.length === 1 && components[0] === "!" )
        return askwith( last ).then( ( _ ) => _.text() );
    last += components[0];
    for ( let i = 1; i < components.length; i++ ){
        last += interpolations[i - 1].toString();
        last += components[i];
    }
    return function ( comps, interps ){
        return ask( comps, interps, last );
    };
}
