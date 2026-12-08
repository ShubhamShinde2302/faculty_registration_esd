package edu.erp.faculty;

import java.awt.image.BufferedImage;
import java.io.*;
import java.nio.file.*;
import java.util.*;
import javax.imageio.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

@Component
class Photos {
    final Path root;
    Photos(@Value("${faculty.photo-dir}") String dir) { root=Path.of(dir).toAbsolutePath(); }

    BufferedImage decode(MultipartFile file) {
        if(file==null || file.isEmpty() || file.getSize()>2L*1024*1024)
            throw new IllegalArgumentException("Choose a JPEG or PNG photograph up to 2 MB.");
        try(var stream=file.getInputStream(); var input=ImageIO.createImageInputStream(stream)) {
            if(input==null) throw new IllegalArgumentException("The photograph could not be read.");
            var readers=ImageIO.getImageReaders(input);
            if(!readers.hasNext()) throw new IllegalArgumentException("The photograph must be a JPEG or PNG image.");
            var reader=readers.next();
            try {
                if(!Set.of("jpeg","png").contains(reader.getFormatName().toLowerCase(Locale.ROOT)))
                    throw new IllegalArgumentException("Choose a JPEG or PNG photograph.");
                reader.setInput(input);
                if((long)reader.getWidth(0)*reader.getHeight(0)>8_000_000)
                    throw new IllegalArgumentException("The photograph exceeds 8 megapixels.");
                var image=reader.read(0);
                if(image==null) throw new IllegalArgumentException("The photograph could not be read.");
                return image;
            } finally { reader.dispose(); }
        } catch(IOException e) { throw new IllegalArgumentException("The photograph could not be read."); }
    }
    Path save(BufferedImage image) throws IOException {
        Files.createDirectories(root);
        Path path=Files.createTempFile(root,"faculty-",".png");
        try {
            if(!ImageIO.write(image,"png",path.toFile())) throw new IOException("PNG encoder unavailable");
            return path;
        } catch(IOException | RuntimeException e) { Files.deleteIfExists(path); throw e; }
    }
}
