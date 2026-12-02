package com.kira.training;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;

/** Proveedor privado mínimo: la app de cámara escribe aquí la foto (sin permisos de almacenamiento). */
public class PhotoProvider extends ContentProvider {
    static final String AUTHORITY = "com.kira.training.photos";

    static Uri newUri() {
        return Uri.parse("content://" + AUTHORITY + "/cam_" + System.currentTimeMillis() + ".jpg");
    }

    static File fileFor(Context c, Uri uri) {
        File dir = new File(c.getCacheDir(), "camera");
        if (!dir.exists()) dir.mkdirs();
        String name = new File(String.valueOf(uri.getLastPathSegment())).getName();
        return new File(dir, name);
    }

    @Override public boolean onCreate() { return true; }

    @Override
    public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        File f = fileFor(getContext(), uri);
        int m = ParcelFileDescriptor.parseMode(mode);
        if (mode.contains("w")) m |= ParcelFileDescriptor.MODE_CREATE;
        return ParcelFileDescriptor.open(f, m);
    }

    @Override public String getType(Uri uri) { return "image/jpeg"; }

    @Override
    public Cursor query(Uri uri, String[] projection, String selection, String[] args, String sort) {
        File f = fileFor(getContext(), uri);
        MatrixCursor c = new MatrixCursor(new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE});
        c.addRow(new Object[]{f.getName(), f.length()});
        return c;
    }

    @Override public Uri insert(Uri uri, ContentValues values) { return null; }
    @Override public int delete(Uri uri, String s, String[] a) { return fileFor(getContext(), uri).delete() ? 1 : 0; }
    @Override public int update(Uri uri, ContentValues v, String s, String[] a) { return 0; }
}
