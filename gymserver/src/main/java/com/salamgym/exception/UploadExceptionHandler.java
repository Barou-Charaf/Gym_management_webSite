package com.salamgym.exception;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartException;
import java.io.UncheckedIOException;
import java.util.Map;

@RestControllerAdvice
public class UploadExceptionHandler {
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, String>> tooLarge(MaxUploadSizeExceededException exception) {
        return ResponseEntity.status(413).body(Map.of("message",
                "The upload is too large. Use images of 5 MB or less, with no more than 4 images per product."));
    }

    @ExceptionHandler(MultipartException.class)
    public ResponseEntity<Map<String, String>> invalidUpload(MultipartException exception) {
        return ResponseEntity.badRequest().body(Map.of("message",
                "The upload could not be read. Select your files again and retry."));
    }

    @ExceptionHandler(UncheckedIOException.class)
    public ResponseEntity<Map<String, String>> storageFailure(UncheckedIOException exception) {
        return ResponseEntity.internalServerError().body(Map.of("message",
                "The server could not save the image. Please try again or contact the gym administrator."));
    }
}
