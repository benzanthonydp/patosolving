package com.benz.patosolving;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import android.webkit.MimeTypeMap;
import java.io.File;
import java.io.FileNotFoundException;
import java.io.IOException;

/** Serves downloaded APK update installers read-only via content://com.benz.patosolving.files/ */
public final class Files extends ContentProvider {
    static File dir(android.content.Context c) {
        return new File(c.getCacheDir(), "share");
    }

    private File file(Uri uri) throws FileNotFoundException {
        String n = uri.getLastPathSegment();
        if (n == null || n.isEmpty() || n.contains("/") || n.equals(".") || n.equals("..")) throw new FileNotFoundException();
        File d = dir(getContext()), f = new File(d, n);
        try {
            if (!f.getCanonicalFile().getParentFile().equals(d.getCanonicalFile())) throw new FileNotFoundException();
        } catch (IOException e) {
            throw new FileNotFoundException();
        }
        if (!f.isFile()) throw new FileNotFoundException();
        return f;
    }

    @Override public boolean onCreate() { return true; }

    @Override public String getType(Uri uri) {
        String n = uri.getLastPathSegment();
        int i = n == null ? -1 : n.lastIndexOf('.');
        String ext = i < 0 ? "" : n.substring(i + 1).toLowerCase();
        if (ext.equals("apk")) return "application/vnd.android.package-archive";
        String t = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
        return t != null ? t : "application/octet-stream";
    }

    @Override public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        if (mode != null && (mode.contains("w") || mode.contains("t") || mode.contains("a"))) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(file(uri), ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override public Cursor query(Uri uri, String[] projection, String sel, String[] args, String sort) {
        File f;
        try { f = file(uri); } catch (FileNotFoundException e) { return null; }
        if (projection == null) projection = new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        int n = 0;
        String[] cols = new String[projection.length];
        Object[] vals = new Object[projection.length];
        for (String c : projection) {
            if (OpenableColumns.DISPLAY_NAME.equals(c)) { cols[n] = c; vals[n++] = f.getName(); }
            else if (OpenableColumns.SIZE.equals(c)) { cols[n] = c; vals[n++] = f.length(); }
        }
        String[] c2 = new String[n];
        Object[] v2 = new Object[n];
        System.arraycopy(cols, 0, c2, 0, n);
        System.arraycopy(vals, 0, v2, 0, n);
        MatrixCursor m = new MatrixCursor(c2, 1);
        m.addRow(v2);
        return m;
    }

    @Override public Uri insert(Uri uri, ContentValues v) { throw new UnsupportedOperationException(); }
    @Override public int delete(Uri uri, String s, String[] a) { return 0; }
    @Override public int update(Uri uri, ContentValues v, String s, String[] a) { return 0; }
}
