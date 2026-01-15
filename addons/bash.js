import * as zx from "zx";
import { zip } from "lodash";

console.log( zx )

export default async function(components, interpolations, last = "", ask){
    const head = components[0];
    const comps = [ ...components ].slice(1);
    const command = head + zip(interpolations, comps).map( ([interp, comp]) => `${ interp }${ comp }`).join('');
    const {
        stdout
    } = await zx.$`${command}`;
    return function( nextComps, nextInterps ){
        return ask( nextComps, nextInterps, last + stdout, true );
    }
}
