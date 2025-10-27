import { $ } from "zx";
import chalk from "chalk";
import repl from "node:repl";
import vm from "node:vm";
import ask from "./openai/ask.js";

const context = vm.createContext( {
	$,
	ask,
	console,
} );

const r = repl.start( {
	prompt   : chalk.cyan( "agent > " ),
	useGlobal: false,
} );

r.context = context;
