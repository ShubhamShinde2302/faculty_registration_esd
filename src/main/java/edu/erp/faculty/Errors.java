package edu.erp.faculty;

import java.util.Map;
import java.io.IOException;
import org.springframework.http.*;
import org.springframework.dao.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
class Errors {
    @ExceptionHandler(IllegalArgumentException.class)
    ResponseEntity<?> invalid(IllegalArgumentException e) { return reply(HttpStatus.BAD_REQUEST,e.getMessage()); }
    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<?> conflict(ResponseStatusException e) { return reply(e.getStatusCode(),e.getReason()); }
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    ResponseEntity<?> large() { return reply(HttpStatus.PAYLOAD_TOO_LARGE,"Choose a photograph up to 2 MB."); }
    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<?> constraint() { return reply(HttpStatus.CONFLICT,"Registration conflicts with an existing record."); }
    @ExceptionHandler({IOException.class,DataAccessResourceFailureException.class,CannotAcquireLockException.class})
    ResponseEntity<?> unavailable() { return reply(HttpStatus.SERVICE_UNAVAILABLE,"Storage is unavailable. Try again."); }
    private ResponseEntity<?> reply(HttpStatusCode status,String message) {
        return ResponseEntity.status(status).body(Map.of("message",message));
    }
}
