import {db} from "./connection";

export function insertPhoto(file_path: string, taken_at?: string, latitude?: number, longitude?: number): number {
    const result = db.runSync("INSERT INTO photos (file_path, taken_at, latitude, longitude) VALUES (?, ?, ?, ?)", [file_path, taken_at??null, latitude??null, longitude??null]);

    return result.lastInsertRowId;
}

type NewEncounter = {
    simplified: string;
    photo_id?: number;
    crop_x?: number;
    crop_y?: number;
    crop_width?: number;
    crop_height?: number;
    sentence?: string;
    note?: string;
};

export function insertEncounter(e: NewEncounter): number { 
    const logged_at = new Date().toISOString();
    const result = db.runSync("INSERT INTO encounters (simplified, photo_id, crop_x, crop_y, crop_width, crop_height, sentence, note, logged_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)", [e.simplified, e.photo_id??null, e.crop_x??null, e.crop_y??null, e.crop_width??null, e.crop_height??null, e.sentence??null, e.note??null, logged_at]);
    return result.lastInsertRowId;
 }