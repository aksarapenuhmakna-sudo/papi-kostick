package com.psiko.mypsiko;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

@CapacitorPlugin(name = "PdfSaver")
public class PdfSaverPlugin extends Plugin {

    @PluginMethod
    public void savePdf(PluginCall call) {
        String filename = call.getString("filename");
        String base64Data = call.getString("base64Data");

        if (filename == null || filename.isEmpty() || base64Data == null || base64Data.isEmpty()) {
            call.reject("Nama file atau data PDF kosong.");
            return;
        }

        // Strip data URI prefix if present (e.g. data:application/pdf;filename=...;base64,)
        int commaIdx = base64Data.indexOf(',');
        if (commaIdx != -1) {
            base64Data = base64Data.substring(commaIdx + 1);
        }

        byte[] pdfBytes;
        try {
            pdfBytes = Base64.decode(base64Data, Base64.DEFAULT);
        } catch (Exception e) {
            call.reject("Gagal membaca data PDF: " + e.getMessage());
            return;
        }

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentResolver resolver = getContext().getContentResolver();
                ContentValues values = new ContentValues();
                values.put(MediaStore.Downloads.DISPLAY_NAME, filename);
                values.put(MediaStore.Downloads.MIME_TYPE, "application/pdf");
                values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);

                Uri uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                if (uri == null) {
                    call.reject("Gagal membuat file di folder Download.");
                    return;
                }
                try (OutputStream out = resolver.openOutputStream(uri)) {
                    if (out == null) {
                        call.reject("Gagal membuka stream file Download.");
                        return;
                    }
                    out.write(pdfBytes);
                    out.flush();
                }

                JSObject res = new JSObject();
                res.put("saved", true);
                res.put("path", "Download/" + filename);
                res.put("uri", uri.toString());
                call.resolve(res);
            } else {
                File downloadsDir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                if (downloadsDir != null && !downloadsDir.exists()) {
                    downloadsDir.mkdirs();
                }
                File outFile = new File(downloadsDir, filename);
                try (FileOutputStream fos = new FileOutputStream(outFile)) {
                    fos.write(pdfBytes);
                    fos.flush();
                } catch (Exception legacyErr) {
                    // Fallback to app-specific external Documents dir if legacy storage permission is restricted
                    File fallbackDir = getContext().getExternalFilesDir(Environment.DIRECTORY_DOCUMENTS);
                    if (fallbackDir != null && !fallbackDir.exists()) {
                        fallbackDir.mkdirs();
                    }
                    outFile = new File(fallbackDir, filename);
                    try (FileOutputStream fos = new FileOutputStream(outFile)) {
                        fos.write(pdfBytes);
                        fos.flush();
                    }
                }

                MediaScannerConnection.scanFile(
                    getContext(),
                    new String[]{outFile.getAbsolutePath()},
                    new String[]{"application/pdf"},
                    null
                );

                JSObject res = new JSObject();
                res.put("saved", true);
                res.put("path", outFile.getAbsolutePath());
                call.resolve(res);
            }
        } catch (Exception e) {
            call.reject("Gagal menyimpan PDF: " + e.getMessage());
        }
    }
}
