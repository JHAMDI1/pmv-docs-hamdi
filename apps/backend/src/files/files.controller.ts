import {
  Controller, UseInterceptors, UploadedFile, UploadedFiles, UseGuards, Get, Post, Put, Delete, Param, Query, Res, Body
} from '@nestjs/common';
import { FilesService } from './files.service.js';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { Paginate } from 'nestjs-paginate';
import type { PaginateQuery } from 'nestjs-paginate';
import { JwtAuthGuard } from '../auth-local/guards/jwt-auth.guard.js';
import type { Response } from 'express';
import { createReadStream, existsSync } from 'node:fs';
import path from 'node:path';
import { ApiTags, ApiOperation, ApiResponse, ApiConsumes, ApiBody, ApiParam, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { Roles } from '../roles/roles.decorator.js';
import { RoleCodeEnum } from '../roles/roles.enum.js';
import { RolesGuard } from '../roles/roles.guard.js';
import { FilesDto, PresignedUrlResponseDto, PresignedUrlRequestDto } from './dto/files.dto.js';

@ApiTags('Files')
@UseGuards(JwtAuthGuard)
@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Upload a single file' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ description: 'File to upload', schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' } } } })
  @ApiResponse({ status: 201, description: 'File uploaded successfully.', type: FilesDto })
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    return this.filesService.uploadFile(file);
  }

  @Post('upload-multiple')
  @UseInterceptors(FilesInterceptor('files', 10))
  @ApiOperation({ summary: 'Upload multiple files' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ description: 'Files to upload', schema: { type: 'object', properties: { files: { type: 'array', items: { type: 'string', format: 'binary' } } } } })
  @ApiResponse({ status: 201, description: 'Files uploaded successfully.', type: [FilesDto] })
  uploadMultipleFiles(@UploadedFiles() files: Array<Express.Multer.File>) {
    return this.filesService.uploadMultipleFiles(files);
  }

  @Post('presigned-url')
  @ApiOperation({ summary: 'Get a presigned URL for file upload' })
  @ApiResponse({ status: 201, description: 'Presigned URL generated.', type: PresignedUrlResponseDto })
  getPresignedUrl(@Body() body: PresignedUrlRequestDto) {
    return this.filesService.getPresignedUrl(body.type);
  }

  @Get()
  @ApiOperation({ summary: 'List all files with pagination' })
  @ApiResponse({ status: 200, description: 'A paginated list of files.' })
  listFiles(@Paginate() query: PaginateQuery) {
    return this.filesService.findAllPaginated(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single file by ID' })
  @ApiParam({ name: 'id', description: 'File ID' })
  @ApiResponse({ status: 200, description: 'File details.', type: FilesDto })
  @ApiResponse({ status: 404, description: 'File not found.' })
  getFile(@Param('id') id: string) {
    return this.filesService.findOne({ id });
  }

    @Put(':id')
  @ApiBearerAuth()
  @Roles(RoleCodeEnum.SUPERADMIN)
  @UseGuards(RolesGuard)
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Update a file' })
  @ApiParam({ name: 'id', description: 'File ID' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ description: 'New file to upload', schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' } } } })
  @ApiResponse({ status: 200, description: 'File updated successfully.', type: FilesDto })
  updateFile(@Param('id') id: string, @UploadedFile() file: Express.Multer.File) {
    return this.filesService.updateFile(id, file);
  }

    @Delete(':id')
  @ApiBearerAuth()
  @Roles(RoleCodeEnum.SUPERADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Delete a file' })
  @ApiParam({ name: 'id', description: 'File ID' })
  @ApiResponse({ status: 200, description: 'File deleted successfully.' })
  deleteFile(@Param('id') id: string) {
    return this.filesService.deleteFile(id);
  }

  @Get('download/:id')
  @ApiOperation({ summary: 'Get a download URL for a file' })
  @ApiParam({ name: 'id', description: 'File ID' })
  @ApiResponse({ status: 200, description: 'Download URL.' })
  async getDownloadUrl(@Param('id') id: string) {
    return this.filesService.getDownloadUrlById(id);
  }

  @Get('raw/:key')
  @ApiOperation({ summary: 'Get the raw content of a locally stored file' })
  @ApiParam({ name: 'key', description: 'File key (the filename in the uploads folder)' })
  @ApiResponse({ status: 200, description: 'File content as a stream.' })
  @ApiResponse({ status: 404, description: 'File not found.' })
  async getRawLocal(@Param('key') key: string, @Res() res: Response) {
    const filePath = path.join(process.cwd(), 'uploads', key);
    if (!existsSync(filePath)) {
      res.status(404).send('Not found');
      return;
    }
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `inline; filename="${key}"`);
    createReadStream(filePath).pipe(res);
  }
}
