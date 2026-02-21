use std::env;
use std::fs;
use std::process;
use image::{Rgb, RgbImage};

fn main() {
    let mut args: Vec<String> = env::args().collect();

    // Check for --loop-y and extract it if present
    let mut loop_y = false;
    args.retain(|arg| {
        if arg == "--loop-y" {
            loop_y = true;
            false
        } else {
            true
        }
    });

    if args.len() != 4 {
        eprintln!("Usage: {} [--loop-y] <input_file> <output_file> <size>", args[0]);
        process::exit(1);
    }

    let input_file = &args[1];
    let output_file = &args[2];
    let size: u32 = match args[3].parse() {
        Ok(s) => s,
        Err(_) => {
            eprintln!("Error: size must be a valid non-negative integer");
            process::exit(1);
        }
    };

    let bytes = match fs::read(input_file) {
        Ok(b) => b,
        Err(e) => {
            eprintln!("Error reading input file: {}", e);
            process::exit(1);
        }
    };

    if bytes.is_empty() {
        eprintln!("Error: input file is empty");
        process::exit(1);
    }

    let mut img = RgbImage::new(size, size);
    let mut byte_idx = 0;

    if !loop_y {
        for x in 0..size {
            for y in 0..size {
                let r = bytes[byte_idx % bytes.len()];
                byte_idx += 1;
                let g = bytes[byte_idx % bytes.len()];
                byte_idx += 1;
                let b = bytes[byte_idx % bytes.len()];
                byte_idx += 1;

                img.put_pixel(x, y, Rgb([r, g, b]));
            }
        }
    } else {
        for y in 0..size {
            for x in 0..size {
                let r = bytes[byte_idx % bytes.len()];
                byte_idx += 1;
                let g = bytes[byte_idx % bytes.len()];
                byte_idx += 1;
                let b = bytes[byte_idx % bytes.len()];
                byte_idx += 1;

                img.put_pixel(x, y, Rgb([r, g, b]));
            }
        }
    }

    if let Err(e) = img.save(output_file) {
        eprintln!("Error saving output image: {}", e);
        process::exit(1);
    }

    println!("Successfully generated image to {}", output_file);
}
