package com.psiko.mypsiko;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(PdfSaverPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
