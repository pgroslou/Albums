SELECT Songs.id,
    Albums.name,
    Songs.SongName,
    Songs.AlbumOrder,
    Songs.RunTime,
    Songs.Singer,
    Songs.Leveled,
    Songs.Ready,
    Songs.VolAdjustment,
    Songs.description
FROM Albums,
    Songs
WHERE Albums.id = Songs.AlbumId
ORDER BY Albums.dateReleased DESC,
    Songs.AlbumOrder ASC