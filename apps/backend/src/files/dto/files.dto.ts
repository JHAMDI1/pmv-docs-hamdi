import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUrl } from 'class-validator';

export class FilesDto {
  @ApiProperty({ example: 'clx5q1j1z0000a8c0e1e1b1b1', description: 'File ID' })
  @IsString()
  id: string;

  @ApiProperty({ example: '/uploads/my-file.jpg', description: 'Path to the file' })
  @IsString()
  path: string;
}

export class PresignedUrlResponseDto {
  @ApiProperty({ example: 'https://my-bucket.s3.amazonaws.com/...', description: 'Presigned URL for file upload' })
  @IsUrl()
  url: string;

  @ApiProperty({ example: 'my-file.jpg', description: 'Key of the file in the bucket' })
  @IsString()
  key: string;
}

export class PresignedUrlRequestDto {
  @ApiProperty({ example: 'image/jpeg', description: 'MIME type of the file to upload' })
  @IsString()
  type: string;
}