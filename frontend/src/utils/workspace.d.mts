export const keys: Readonly<{favorites:string;checklists:string;learning:string}>
export function validId(id:unknown): id is string
export function read(storage:Storage,key:string,fallback:unknown): any
export function write(storage:Storage,key:string,value:unknown): boolean
export function readFavorites(storage:Storage): string[]
export function toggleFavorite(storage:Storage,id:string): {ok:boolean;ids:string[]}
export function numberedItems(text:unknown): string[]
export function isOwnedPack(resource:any,kind:string): boolean
export function templateText(resource:any): string
export function checklistItems(resource:any): string[]
export function signature(version:unknown,items:string[]): string
export function checklistState(storage:Storage,id:string,sig:string,count:number): number[]
export function saveChecklist(storage:Storage,id:string,sig:string,checked:number[],count:number): boolean
export const learningSteps: readonly string[]
export function learningState(storage:Storage,id:string,version:unknown): number[]
export function saveLearning(storage:Storage,id:string,version:unknown,checked:number[]): boolean
export function localRecords(storage:Storage,key:string): string[]
export function removeLocalRecord(storage:Storage,key:string,id:string): boolean
export function clearWorkspace(storage:Storage): boolean
export function filterPhrases<T extends {system_tag?:string;title?:string;content?:string}>(phrases:T[]|undefined,system:string,query:string): T[]
export function readingWorksheet(title:string,version:unknown,source?:string): string

export const browserStorage: Storage
