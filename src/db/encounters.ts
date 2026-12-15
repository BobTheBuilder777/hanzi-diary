import {db} from "./connection";

export function insertPhoto(file_path: string, taken_at?: string, latitude?: number, longitude?: number): number {
    const result = db.runSync("INSERT INTO photos (file_path, taken_at, latitude, longitude) VALUES (?, ?, ?, ?)", [file_path, taken_at??null, latitude??null, longitude??null]);

    return result.lastInsertRowId;
}

