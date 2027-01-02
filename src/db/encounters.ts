// import encounters.db that connection.ts exported
import { db } from "./connection";
/* defines a function named insertPhoto that takes as arguments file_path, when it is taken (optional), location (optional)
and insert into photos table taken at, longitude and latitude are optional.*/

export function insertPhoto(file_path: string, taken_at?: string, latitude?: number, longitude?: number): number {
    const result = db.runSync("INSERT INTO photos (file_path, taken_at, latitude, longitude) VALUES (?, ?, ?, ?)", [file_path, taken_at??null, latitude??null, longitude??null]);

    return result.lastInsertRowId;
}
// before writing into encounters.db
type NewEncounter = {
    simplified: string;
    photo_id?: number;
    crop_x?: number;
    crop_y?: number;
    crop_width?: number;
    crop_height?: number;
    sentence?: string;
    note?: string;
    traditional?: string;
    pinyin?: string;
};

export function insertEncounter(e: NewEncounter): number { 
    const logged_at = new Date().toISOString();
    const result = db.runSync("INSERT INTO encounters (simplified, photo_id, crop_x, crop_y, crop_width, crop_height, sentence, note, logged_at, traditional, pinyin) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", [e.simplified, e.photo_id??null, e.crop_x??null, e.crop_y??null, e.crop_width??null, e.crop_height??null, e.sentence??null, e.note??null, logged_at, e.traditional??null, e.pinyin??null]);
    return result.lastInsertRowId;
 }

// mark scheme to retrieve previous encounter data from encounters.db
export type Encounter = {
    id: number;
    simplified: string;
    photo_id:number|null;
    crop_x:number|null;
    crop_y:number|null;
    crop_width:number|null;
    crop_height:number|null;
    sentence:string|null;
    note:string|null;
    logged_at:string;
};
// defines a function to retrieve all past encounters for each simplified chatacter
export function getEncountersForWord (simplified:string): 
Encounter[] {
    return db.getAllSync<Encounter>("SELECT * FROM encounters WHERE simplified = ? ORDER BY logged_at DESC, id DESC", [simplified]);
}


// group recent searches by simplified, and gets the most recent encounter (only the most recent one) of any word,
export function getRecentEncounters(limit:number): Encounter[] {
    return db.getAllSync<Encounter>("SELECT *, MAX(id) FROM encounters GROUP BY simplified ORDER BY logged_at DESC, id DESC LIMIT ?", [limit] );
}

// deletes one encounter
export function deleteEncounter(id:number): void {
    db.runSync("DELETE FROM encounters WHERE id = ?", [id]);
}

// updates the notes for an encounter
export function updateEncounterNote(id:number, note:string): void {
    db.runSync("UPDATE encounters SET note = ? WHERE id = ?", [note, id])
}

// counts how many times a word has been logged
export function getEncounterCount(simplified: string): number {
    const row = db.getFirstSync<{ count: number }>("SELECT COUNT(*) AS count FROM encounters WHERE simplified = ?", [simplified]);
    return row?.count ?? 0;
}